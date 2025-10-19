import os, time
import numpy as np, pandas as pd, joblib, torch
from torch import nn
from torch.utils.data import Dataset, DataLoader, WeightedRandomSampler
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score, f1_score, classification_report
from transformers import AutoTokenizer, AutoModelForSequenceClassification, get_linear_schedule_with_warmup, set_seed
from torch.optim import AdamW

CSV_PATH   = "mentiai_text_balanced_augmented.csv"
MODEL_NAME = "microsoft/deberta-v3-small"  
SAVE_DIR   = "stress_text_only_deberta_v3s"

MAX_LEN    = 256
BATCH_SIZE = 8
EPOCHS     = 10
LR         = 2e-5
WEIGHT_DECAY = 0.01
WARMUP_PCT = 0.1

set_seed(42)
torch.manual_seed(42)
np.random.seed(42)

df = pd.read_csv(CSV_PATH)
texts = df["specific_concerns"].fillna("").astype(str).tolist()
labels_raw = df["stress_intensity"].astype(str).tolist()

le = LabelEncoder()
labels = le.fit_transform(labels_raw)
num_labels = len(le.classes_)
print("Classes:", list(le.classes_))

X_train, X_val, y_train, y_val = train_test_split(
    texts, labels, test_size=0.2, random_state=42, stratify=labels
)

tok = AutoTokenizer.from_pretrained(MODEL_NAME)

def tokenize_batch(text_list):
    return tok(text_list, truncation=True, padding=True, max_length=MAX_LEN)

train_enc = tokenize_batch(X_train)
val_enc   = tokenize_batch(X_val)

class TextDS(Dataset):
    def __init__(self, encodings, y):
        self.enc, self.y = encodings, y
    def __len__(self): return len(self.y)
    def __getitem__(self, i):
        item = {k: torch.tensor(v[i]) for k, v in self.enc.items()}
        item["labels"] = torch.tensor(int(self.y[i]))
        return item

train_ds = TextDS(train_enc, y_train)
val_ds   = TextDS(val_enc,   y_val)

class_counts = np.bincount(y_train, minlength=num_labels)
class_weights = 1.0 / np.maximum(class_counts, 1)
sample_weights = class_weights[y_train]
sampler = WeightedRandomSampler(weights=torch.tensor(sample_weights, dtype=torch.double),
                                num_samples=len(sample_weights),
                                replacement=True)

train_loader = DataLoader(train_ds, batch_size=BATCH_SIZE, sampler=sampler)
val_loader   = DataLoader(val_ds,   batch_size=BATCH_SIZE, shuffle=False)

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print("Device:", device)

model = AutoModelForSequenceClassification.from_pretrained(MODEL_NAME, num_labels=num_labels).to(device)

loss_weights = torch.tensor(class_weights, dtype=torch.float32, device=device)
criterion = nn.CrossEntropyLoss(weight=loss_weights)

optimizer = AdamW(model.parameters(), lr=LR, weight_decay=WEIGHT_DECAY)

num_training_steps = EPOCHS * len(train_loader)
num_warmup_steps = int(WARMUP_PCT * num_training_steps)
scheduler = get_linear_schedule_with_warmup(optimizer, num_warmup_steps, num_training_steps)

def evaluate():
    model.eval()
    all_logits, all_true = [], []
    with torch.no_grad():
        for batch in val_loader:
            batch = {k: v.to(device) for k, v in batch.items()}
            labels = batch.pop("labels")
            outputs = model(**batch)
            all_logits.append(outputs.logits.cpu())
            all_true.extend(labels.cpu().numpy().tolist())
    logits = torch.cat(all_logits, dim=0).numpy()
    preds = logits.argmax(axis=1)
    acc = accuracy_score(all_true, preds)
    f1m = f1_score(all_true, preds, average="macro")
    print(classification_report(all_true, preds, target_names=list(le.classes_), digits=3))
    return acc, f1m

best_f1 = -1.0
os.makedirs(SAVE_DIR, exist_ok=True)

for epoch in range(1, EPOCHS+1):
    model.train()
    t0 = time.time()
    running_loss = 0.0

    for batch in train_loader:
        batch = {k: v.to(device) for k, v in batch.items()}
        labels = batch.pop("labels")
        outputs = model(**batch)
        logits = outputs.logits
        loss = criterion(logits, labels)

        running_loss += loss.item()
        loss.backward()
        nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
        optimizer.step()
        scheduler.step()
        optimizer.zero_grad()

    train_loss = running_loss / max(1, len(train_loader))
    acc, f1m = evaluate()
    print(f"Epoch {epoch}/{EPOCHS} | train_loss={train_loss:.4f} | val_acc={acc:.3f} | val_f1_macro={f1m:.3f} | time={time.time()-t0:.1f}s")

    if f1m > best_f1:
        best_f1 = f1m
        model.save_pretrained(SAVE_DIR)
        tok.save_pretrained(SAVE_DIR)
        joblib.dump(le, os.path.join(SAVE_DIR, "label_encoder.pkl"))
        print(f"  ↳ saved BEST to {SAVE_DIR} (f1_macro={best_f1:.3f})")

print("Done. Best macro-F1:", best_f1)
