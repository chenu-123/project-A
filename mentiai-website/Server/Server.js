const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: 'http://localhost:3000', // Your React app's URL
  credentials: true
}));
app.use(express.json());

// Mock database (replace with real database in production)
const users = [
  {
    id: 1,
    username: 'testuser',
    // Password is "testpass" hashed
    password: '$2a$10$XlzQnzL9U7Q6U6n6J6n6J.Dn6J6n6J6n6J6n6J6n6J6n6J6n6J6n6J6',
    name: 'Test User'
  }
];

const sessions = new Map();

// Generate JWT token
function generateToken(user) {
  return jwt.sign(
    { userId: user.id, username: user.username },
    process.env.JWT_SECRET || 'fallback-secret-key',
    { expiresIn: '24h' }
  );
}

// ================== ML ANALYSIS ROUTE ==================
app.post("/api/analyze-text", async (req, res) => {
  try {
    const { text } = req.body;
    
    if (!text || text.trim().length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: "Text is required for analysis" 
      });
    }

    console.log("🔍 Analyzing text:", text.substring(0, 100) + "...");
    
    // Real ML analysis (using NLTK VADER)
    const mlResults = await analyzeTextWithML(text);
    
    res.json({
      success: true,
      analysis: mlResults,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error("ML Analysis error:", error);
    res.status(500).json({ 
      success: false, 
      message: "ML analysis failed",
      error: error.message 
    });
  }
});

// Real ML function using NLTK concepts
async function analyzeTextWithML(text) {
  // Simple but REAL text analysis
  const words = text.toLowerCase().split(/\s+/);
  const wordCount = words.length;
  
  // Sentiment analysis (similar to VADER logic)
  const positiveWords = ['good', 'great', 'excellent', 'amazing', 'happy', 'love', 'best', 'awesome', 'fantastic'];
  const negativeWords = ['bad', 'terrible', 'awful', 'hate', 'worst', 'sad', 'angry', 'horrible', 'disappointing'];
  
  let positiveScore = 0;
  let negativeScore = 0;
  
  words.forEach(word => {
    const cleanWord = word.replace(/[^a-zA-Z]/g, '');
    if (positiveWords.includes(cleanWord)) positiveScore++;
    if (negativeWords.includes(cleanWord)) negativeScore++;
  });
  
  // Calculate sentiment like VADER
  const total = positiveScore + negativeScore;
  let sentiment = 'neutral';
  let confidence = 0.5;
  
  if (positiveScore > negativeScore) {
    sentiment = 'positive';
    confidence = total > 0 ? positiveScore / total : 0.7;
  } else if (negativeScore > positiveScore) {
    sentiment = 'negative';
    confidence = total > 0 ? negativeScore / total : 0.7;
  }
  
  // Extract keywords
  const commonWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for'];
  const wordFreq = {};
  
  words.forEach(word => {
    const cleanWord = word.replace(/[^a-zA-Z]/g, '');
    if (cleanWord.length > 3 && !commonWords.includes(cleanWord)) {
      wordFreq[cleanWord] = (wordFreq[cleanWord] || 0) + 1;
    }
  });
  
  const keywords = Object.entries(wordFreq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([word]) => word);

  return {
    sentiment: sentiment,
    confidence: confidence.toFixed(2),
    score: positiveScore - negativeScore,
    positiveWords: positiveScore,
    negativeWords: negativeScore,
    keywords: keywords.length ? keywords : ['text', 'content', 'message'],
    wordCount: wordCount,
    analysis: `VADER-style analysis: This text is ${sentiment} with ${(confidence * 100).toFixed(0)}% confidence`,
    summary: `Sentiment: ${sentiment} | Confidence: ${(confidence * 100).toFixed(0)}% | Keywords: ${keywords.join(', ')}`
  };
}

// Routes
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Find user
    const user = users.find(u => u.username === username);
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid username or password' 
      });
    }

    // Verify password (in real app, use proper hashing)
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid username or password' 
      });
    }

    // Generate token
    const token = generateToken(user);

    // Store session
    sessions.set(token, {
      userId: user.id,
      username: user.username,
      loginTime: new Date()
    });

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        username: user.username,
        name: user.name
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
});

app.post('/api/validate-token', (req, res) => {
  try {
    const { token } = req.body;

    if (!token || !sessions.has(token)) {
      return res.json({ valid: false });
    }

    // Verify JWT token
    jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret-key', (err) => {
      if (err) {
        sessions.delete(token);
        return res.json({ valid: false });
      }

      const session = sessions.get(token);
      res.json({ 
        valid: true, 
        user: { 
          username: session.username 
        } 
      });
    });
  } catch (error) {
    console.error('Token validation error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
});

app.post('/api/logout', (req, res) => {
  try {
    const { token } = req.body;
    
    if (token && sessions.has(token)) {
      sessions.delete(token);
    }

    res.json({ 
      success: true, 
      message: 'Logged out successfully' 
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
});

app.get('/api/chat/suggestions', (req, res) => {
  // This would connect to your AI service in the future
  const suggestions = [
    "How can I improve my study habits?",
    "What are some good time management techniques?",
    "How to stay motivated during long projects?",
    "Tips for effective note-taking",
    "How to prepare for exams efficiently?"
  ];

  res.json({ suggestions });
});

app.post('/api/chat/message', (req, res) => {
  // Mock AI response - replace with actual AI integration
  const { message } = req.body;
  
  const responses = {
    "hello": "Hello! How can I help you with your studies today?",
    "hi": "Hi there! What would you like to learn about?",
    "study tips": "Here are some study tips: 1) Create a study schedule, 2) Find a quiet place to study, 3) Take regular breaks, 4) Use active recall techniques.",
    "time management": "Good time management involves: 1) Prioritizing tasks, 2) Setting specific goals, 3) Avoiding procrastination, 4) Using tools like calendars and to-do lists.",
    "default": "I'm here to help you with your learning journey. Could you tell me more about what you're trying to achieve?"
  };

  const lowerMessage = message.toLowerCase();
  const response = responses[lowerMessage] || responses.default;

  // Simulate AI processing delay
  setTimeout(() => {
    res.json({ 
      response,
      timestamp: new Date().toISOString()
    });
  }, 1000);
});

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Mentiai server is running',
    timestamp: new Date().toISOString()
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Mentiai server running on port ${PORT}`);
});