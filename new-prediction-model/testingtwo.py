import torch, joblib
from transformers import AutoTokenizer, AutoModelForSequenceClassification

MODEL_DIR = "stress_text_only_deberta_v3s"
MAX_LEN   = 256

tok = AutoTokenizer.from_pretrained(MODEL_DIR)
model = AutoModelForSequenceClassification.from_pretrained(MODEL_DIR)
le = joblib.load(f"{MODEL_DIR}/label_encoder.pkl")
model.eval()

def predict_text(text):
    enc = tok([text], return_tensors="pt", truncation=True, padding=True, max_length=MAX_LEN)
    with torch.no_grad():
        logits = model(**enc).logits
        probs = torch.softmax(logits, dim=1).squeeze(0)
    idx = int(torch.argmax(probs).item())
    return le.inverse_transform([idx])[0], float(probs[idx].item())

TEST_CASES = [
    # Not Stressed
    "I feel confident about my upcoming exams.",
    "My group project is on track and everyone is contributing well.",
    "I understand the lecture content clearly and don’t feel pressured.",
    "I am relaxed because I completed my assignments early.",
    "I enjoy participating in tutorials and find them easy to follow.",
    "I feel motivated and balanced with my study routine.",

    # Mildly Stressed
    "Sometimes I feel nervous before presentations, but I manage fine.",
    "Balancing part-time work and study gives me some pressure.",
    "I get distracted during lectures but catch up later with notes.",
    "Extra readings take more time than I expected, but I can handle it.",
    "I feel slightly behind schedule but it’s still manageable.",
    "I sometimes overthink assignments but calm down once I start.",

    # Moderately Stressed
    "Having two deadlines in the same week is making me tense.",
    "I worry about forgetting important details in my exams.",
    "Managing group work delays stresses me out a lot.",
    "I feel constant pressure because I’m behind on my coursework.",
    "I sometimes lose confidence when comparing myself with peers.",
    "Juggling different units this semester is mentally exhausting.",

    # Severely Stressed
    "I can’t concentrate on studies and feel overwhelmed every day.",
    "Thinking about exams keeps me awake at night.",
    "I panic whenever I check the assignment deadlines.",
    "I feel hopeless and unable to catch up with my workload.",
    "I am exhausted and stressed to the point of breaking down.",
    "I feel like everything is collapsing and I can’t handle it anymore."
]

for t in TEST_CASES:
    label, conf = predict_text(t)
    print(f"Input: {t}\nPrediction: {label} | Confidence: {conf:.2f}\n")
