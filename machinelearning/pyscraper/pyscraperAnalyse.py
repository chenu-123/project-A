
import torch, joblib
from transformers import AutoTokenizer, AutoModelForSequenceClassification

import pyscraperLog

# Import unicode decoding for some input sanitisation.
import unidecode
import os

# Analyse text and return data.
class ModelAnalyzer:
    def __init__(self, datatype="null", text="null"):
        self.error = False
        self.errorMessage = "Not Applicable"

        self.prediction = 0
        self.confidence = 0


    def getText(self, datatype, text):
        try:

            self.datatype = datatype
            self.text = text


            if self.sanitizeText() == False:
                pyscraperLog.TaskLog(f"Starting new analysis of {self.text}")
                self.analyseText()

        except:
            pyscraperLog.TaskLog("Text Input Invalid.",error=True)

    def sanitizeText(self):
        try:
            self.text = unidecode.unidecode(self.text)

            if len(self.text) < 16:
                self.error = True
                self.errorMessage = "Text does not meet length requirements."
                return True

            return False

        except:
            return pyscraperLog.TaskLog("Text Input Invalid.",error=True)

    def analyseText(self):
        try:

            MODEL_DIR = "stress_text_only_deberta_v3s"
            MAX_LEN   = 256

            tok = AutoTokenizer.from_pretrained(MODEL_DIR)
            model = AutoModelForSequenceClassification.from_pretrained(MODEL_DIR)
            le = joblib.load(f"{MODEL_DIR}/label_encoder.pkl")
            model.eval()

            enc = tok([self.text], return_tensors="pt", truncation=True, padding=True, max_length=MAX_LEN)
            with torch.no_grad():
                logits = model(**enc).logits
                probs = torch.softmax(logits, dim=1).squeeze(0)
            idx = int(torch.argmax(probs).item())

            self.prediction = le.inverse_transform([idx])[0]
            self.confidence = float(probs[idx].item())
            return pyscraperLog.TaskLog(f"Operation Result: {self.prediction} Confidence: {self.confidence}")

        except:
            pyscraperLog.TaskLog(f"Analysis failed.", error=True)
