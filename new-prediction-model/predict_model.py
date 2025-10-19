import torch
import joblib
from transformers import AutoTokenizer, AutoModelForSequenceClassification

MODEL_DIR = "stress_text_only_deberta_v3s"
MAX_LEN   = 256

tok = AutoTokenizer.from_pretrained(MODEL_DIR)
model = AutoModelForSequenceClassification.from_pretrained(MODEL_DIR)
le = joblib.load(f"{MODEL_DIR}/label_encoder.pkl")

model.eval()

SAMPLES = [
    # Not Stressed
    "I finished my assignments early and feel relaxed about next week.",   # Expected: Not Stressed
    "The lecture content is clear and I understand it well.",              # Expected: Not Stressed
    "I’m enjoying the group work and collaborating smoothly.",             # Expected: Not Stressed
    "I’ve been keeping a steady study routine and it feels comfortable.",  # Expected: Not Stressed

    # Mildly Stressed
    "Sometimes I lose focus in class, but I usually catch up quickly.",    # Expected: Mildly Stressed
    "I feel a bit nervous before presentations, but it’s manageable.",     # Expected: Mildly Stressed
    "The extra readings add some pressure, though I can still handle it.", # Expected: Mildly Stressed
    "I get distracted balancing tasks, but it’s not overwhelming.",        # Expected: Mildly Stressed

    # Moderately Stressed
    "Managing two deadlines this week is making me feel tense.",           # Expected: Moderately Stressed
    "I worry about forgetting details during assessments.",                # Expected: Moderately Stressed
    "I’m behind on projects and feel constant pressure to catch up.",      # Expected: Moderately Stressed
    "I doubt myself before group discussions and it affects my confidence.", # Expected: Moderately Stressed

    # Severely Stressed
    "I can’t concentrate at all and it feels like everything is collapsing.", # Expected: Severely Stressed
    "Exams keep me awake at night and I feel physically exhausted.",       # Expected: Severely Stressed
    "I panic whenever I think about upcoming deadlines.",                  # Expected: Severely Stressed
    "I feel hopeless and unable to manage the workload anymore.",          # Expected: Severely Stressed
]

def predict_text(text: str):
    enc = tok([text], return_tensors="pt", truncation=True, padding=True, max_length=MAX_LEN)
    with torch.no_grad():
        logits = model(**enc).logits
        probs = torch.softmax(logits, dim=1).squeeze(0)
    idx = int(torch.argmax(probs).item())
    label = le.inverse_transform([idx])[0]
    conf = float(probs[idx].item())
    return label, conf

if __name__ == "__main__":
    for i, text in enumerate(SAMPLES, start=1):
        label, conf = predict_text(text)
        print(f"\n#{i} Input: {text}")
        print(f"Prediction: {label}")
        print(f"Confidence: {conf:.2f}")
