import joblib
from sentence_transformers import SentenceTransformer
import numpy as np

# Load the model and encoder
model = joblib.load("mentiai_model_bert.pkl")
encoder = SentenceTransformer("mentiai_bert_encoder")

# Sample test inputs 
test_inputs = [
    "I'm confident I'll ace the upcoming exam.",
    "Lately, I've been overwhelmed with all the assignments.",
    "I feel completely in control of my schedule.",
    "Group projects are stressing me out badly.",
    "This semester has been really smooth and enjoyable.",
    "I get nervous just thinking about presentations.",
    "Nothing is bothering me right now.",
    "Every night I'm anxious about not meeting expectations.",
    "I’ve never felt more focused.",
    "No matter how hard I work, it’s never enough."
]

# Predict and print results
for text in test_inputs:
    embedding = encoder.encode([text])
    prediction = model.predict(embedding)[0]
    confidence = round(np.max(model.predict_proba(embedding)[0]) * 100, 2)
    print(f" Text: {text}")
    print(f" Prediction: {prediction} (Confidence: {confidence}%)\n")
