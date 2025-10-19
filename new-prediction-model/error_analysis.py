import os, torch, joblib
import pandas as pd
from sklearn.metrics import classification_report, confusion_matrix
import seaborn as sns
import matplotlib.pyplot as plt
from transformers import AutoTokenizer, AutoModelForSequenceClassification

MODEL_DIR = "stress_text_only_deberta_v3s"
CSV_PATH  = "mentiai_text_balanced_augmented.csv"
MAX_LEN   = 256

df = pd.read_csv(CSV_PATH)
texts = df["specific_concerns"].astype(str).tolist()
labels = df["stress_intensity"].astype(str).tolist()

tok = AutoTokenizer.from_pretrained(MODEL_DIR)
model = AutoModelForSequenceClassification.from_pretrained(MODEL_DIR)
le = joblib.load(os.path.join(MODEL_DIR, "label_encoder.pkl"))

model.eval()

enc = tok(texts, truncation=True, padding=True, max_length=MAX_LEN, return_tensors="pt")
with torch.no_grad():
    logits = model(**enc).logits
preds = logits.argmax(dim=1).numpy()
true  = le.transform(labels)

print(classification_report(true, preds, target_names=list(le.classes_)))

cm = confusion_matrix(true, preds)
sns.heatmap(cm, annot=True, fmt="d", xticklabels=le.classes_, yticklabels=le.classes_)
plt.xlabel("Predicted")
plt.ylabel("True")
plt.title("Confusion Matrix - Stress Model")
plt.show()
