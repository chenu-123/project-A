from pyscraperAnalyse import ModelAnalyzer

# Example student text
text = "I am feeling overwhelmed with exams and deadlines."

analyzer = ModelAnalyzer()
analyzer.getText(datatype="concerns", text=text)

# Print results
print("Prediction:", analyzer.prediction)
print("Confidence:", analyzer.confidence)
print("Error:", analyzer.error, "| Message:", analyzer.errorMessage)
