# Stress Detection Model

This project uses a transformer-based model (DeBERTa-v3-small) to classify student text inputs into one of four categories:  
**Not Stressed, Mildly Stressed, Moderately Stressed, or Severely Stressed.**

## Dataset
- Place your dataset CSV file in the project folder.  
- The file should include the following columns:  
  - `specific_concerns` → input text  
  - `stress_intensity` → label  

Example dataset: `mentiai_text_balanced_augmented.csv`

## Setup
```bash
# Create virtual environment
python -m venv .venv
source .venv/bin/activate   # or .venv\Scripts\activate on Windows

# Install dependencies
pip install -r requirements.txt
```

## Training
Run the following command to train the model:
```bash
python train_model.py
```
- The best model will be saved in an output directory (e.g., `stress_text_only_deberta_v3s`).  
- Saved artifacts include: model weights, tokenizer, and `label_encoder.pkl`.  

## Testing
To test the model on unseen text samples:
```bash
python predict_model.py
```
This will print outputs like:
```
Input: I can’t sleep and my chest gets tight thinking about exams.
Prediction: Severely Stressed
Confidence: 0.94
```

## Deployment
The saved model directory can be loaded into a web app or API to predict student stress levels from user input forms.
