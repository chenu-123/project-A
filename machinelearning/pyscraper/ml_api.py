import nltk
import sys
import json
from nltk.sentiment import SentimentIntensityAnalyzer

def analyze_text(text):
    """Analyze text sentiment using NLTK VADER"""
    try:
        # Initialize VADER sentiment analyzer
        sia = SentimentIntensityAnalyzer()
        
        # Get sentiment scores
        sentiment_scores = sia.polarity_scores(text)
        
        # Determine sentiment label
        compound_score = sentiment_scores['compound']
        if compound_score >= 0.05:
            sentiment = "positive"
        elif compound_score <= -0.05:
            sentiment = "negative"
        else:
            sentiment = "neutral"
        
        # Extract keywords (simple approach)
        words = nltk.word_tokenize(text)
        stop_words = set(nltk.corpus.stopwords.words('english'))
        keywords = [word for word in words if word.lower() not in stop_words and word.isalpha() and len(word) > 2]
        
        # Return analysis results
        return {
            "sentiment": sentiment,
            "confidence": abs(compound_score),
            "scores": sentiment_scores,
            "keywords": keywords[:10],  # Top 10 keywords
            "word_count": len(words),
            "analysis": f"This text is {sentiment} (confidence: {abs(compound_score):.2f})"
        }
        
    except Exception as e:
        return {"error": f"Analysis failed: {str(e)}"}

# Handle command line input
if __name__ == "__main__":
    if len(sys.argv) > 1:
        for arg in sys.argv[1:]:
            if arg.startswith("inputtext="):
                text = arg.split("=", 1)[1]
                result = analyze_text(text)
                print(json.dumps(result))
                break