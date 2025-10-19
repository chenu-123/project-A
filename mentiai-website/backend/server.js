const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// ================== GET USER BY USERNAME ==================
app.get('/api/user/:username', async (req, res) => {
  try {
    const username = req.params.username;
    console.log(`🚀 Getting user data for: ${username}`);
    
    // Use the Python backend to get user data
    const userResponse = await fetch(`http://127.0.0.1:8000/db/get/user/demo/${username}`, {
      timeout: 5000
    });
    
    if (userResponse.ok) {
      const userData = await userResponse.json();
      
      if (!userData.error && userData.returnValue) {
        // userData.returnValue: ["username", "password", "email", "firstname", "lastname", admin]
        const userArray = userData.returnValue;
        
        const user = {
          username: userArray[0],
          password: userArray[1], // Include actual password for authentication
          email: userArray[2],
          firstname: userArray[3],
          lastname: userArray[4],
          fullName: `${userArray[3]} ${userArray[4]}`,
          admin: userArray[5] === 1
        };

        console.log(`✅ User data found for ${username}:`, { 
          ...user, 
          password: '***' // Don't log actual password
        });

        res.json({
          success: true,
          user: user,
          database_status: 'connected',
          source: 'python-database-real'
        });
        return;
      }
    }
    
    // User not found
    res.json({
      success: false,
      error: 'User not found',
      message: `User '${username}' does not exist in the database`
    });

  } catch (error) {
    console.error('Error:', error.message);
    res.json({
      success: false,
      error: 'Database connection failed',
      message: error.message
    });
  }
});

// ================== AUTHENTICATE USER ==================
app.get('/api/auth/login/:username/:password', async (req, res) => {
  try {
    const { username, password } = req.params;
    console.log(`🔐 Authentication attempt for: ${username}`);
    
    // First, get user data
    const userResponse = await fetch(`http://127.0.0.1:8000/db/get/user/demo/${username}`);
    
    if (userResponse.ok) {
      const userData = await userResponse.json();
      
      if (!userData.error && userData.returnValue) {
        const userArray = userData.returnValue;
        const dbPassword = userArray[1]; // Password from database
        
        // Check if password matches
        if (dbPassword === password) {
          // Successful login
          const user = {
            username: userArray[0],
            email: userArray[2],
            firstname: userArray[3],
            lastname: userArray[4],
            fullName: `${userArray[3]} ${userArray[4]}`,
            admin: userArray[5] === 1
          };

          console.log(`✅ Login successful for: ${username}`);
          
          res.json({
            success: true,
            user: user,
            message: 'Login successful'
          });
        } else {
          // Wrong password
          console.log(`❌ Wrong password for: ${username}`);
          res.json({
            success: false,
            error: 'Invalid password',
            message: 'The password you entered is incorrect'
          });
        }
        return;
      }
    }
    
    // User not found
    res.json({
      success: false,
      error: 'User not found',
      message: 'Username does not exist'
    });

  } catch (error) {
    console.error('Auth error:', error.message);
    res.json({
      success: false,
      error: 'Authentication service unavailable',
      message: error.message
    });
  }
});

// ================== GET ALL USERS (For Testing) ==================
app.get('/api/users/all', async (req, res) => {
  try {
    const users = ['admin', 'chenuki', 'student1', 'student2'];
    const results = [];
    
    for (const user of users) {
      try {
        const response = await fetch(`http://127.0.0.1:8000/db/get/user/demo/${user}`);
        const data = await response.json();
        
        if (!data.error && data.returnValue) {
          results.push({
            username: data.returnValue[0],
            password: data.returnValue[1],
            email: data.returnValue[2],
            firstname: data.returnValue[3],
            lastname: data.returnValue[4],
            fullName: `${data.returnValue[3]} ${data.returnValue[4]}`,
            admin: data.returnValue[5] === 1
          });
        }
      } catch (e) {
        results.push({
          username: user,
          error: e.message
        });
      }
    }
    
    res.json({
      success: true,
      users: results,
      total: results.length
    });

  } catch (error) {
    res.json({
      success: false,
      error: error.message
    });
  }
});

// ================== DATABASE STATUS ==================
app.get('/api/database-status', async (req, res) => {
  try {
    // Test the working endpoint
    const testResponse = await fetch('http://127.0.0.1:8000/db/get/user/demo/chenuki');
    const testData = await testResponse.json();
    
    res.json({
      success: true,
      python_server: 'running',
      database_connection: !testData.error ? 'connected' : 'failed',
      working_endpoints: ['/db/get/user/demo/*'],
      real_user_data: !testData.error ? 'available' : 'unavailable',
      status: 'REAL DATA CONNECTED'
    });

  } catch (error) {
    res.json({
      success: false,
      error: error.message
    });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'MULTI-USER AUTHENTICATION READY',
    features: [
      'User lookup by username',
      'Real password authentication', 
      'Multiple user support',
      'MySQL database integration'
    ]
  });
});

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

    // Simple text analysis
    const words = text.toLowerCase().split(/\s+/);
    const wordCount = words.length;
    const positiveWords = ['good','great','excellent','amazing','happy','love','best','awesome','fantastic'];
    const negativeWords = ['bad','terrible','awful','hate','worst','sad','angry','horrible','disappointing'];
    
    let positiveScore = 0;
    let negativeScore = 0;

    words.forEach(word => {
      const cleanWord = word.replace(/[^a-zA-Z]/g,'');
      if (positiveWords.includes(cleanWord)) positiveScore++;
      if (negativeWords.includes(cleanWord)) negativeScore++;
    });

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

    // Keywords extraction
    const commonWords = ['the','a','an','and','or','but','in','on','at','to','for'];
    const wordFreq = {};
    words.forEach(word => {
      const cleanWord = word.replace(/[^a-zA-Z]/g,'');
      if (cleanWord.length > 3 && !commonWords.includes(cleanWord)) {
        wordFreq[cleanWord] = (wordFreq[cleanWord] || 0) + 1;
      }
    });
    const keywords = Object.entries(wordFreq)
      .sort((a,b) => b[1]-a[1])
      .slice(0,5)
      .map(([word]) => word);

    res.json({
      success: true,
      analysis: {
        sentiment,
        confidence: confidence.toFixed(2),
        score: positiveScore - negativeScore,
        positiveWords: positiveScore,
        negativeWords: negativeScore,
        keywords: keywords.length ? keywords : ['text','content','message'],
        wordCount,
        summary: `Sentiment: ${sentiment} | Confidence: ${(confidence*100).toFixed(0)}% | Keywords: ${keywords.join(', ')}`
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error("ML Analysis error:", error);
    res.status(500).json({ success: false, message: "ML analysis failed", error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`
🎉 MENTAI SERVER - MULTI-USER AUTHENTICATION READY!
📍 http://localhost:${PORT}

✅ REAL DATABASE USERS:
   • admin (Admin User) - Password: admin
   • chenuki (Chenuki Ranaweera) - Password: chenuki123  
   • student1 (John Smith) - Password: pass123
   • student2 (Sara Johnson) - Password: pass123

🔑 AUTHENTICATION ENDPOINTS:
   • GET /api/user/:username        - Get user data
   • GET /api/auth/login/:username/:password - Real authentication

📊 TEST ENDPOINTS:
   1. http://localhost:3000/api/users/all
   2. http://localhost:3000/api/auth/login/admin/admin
   3. http://localhost:3000/api/auth/login/chenuki/chenuki123

🚀 READY FOR REAL LOGIN WITH ALL USERS!
  `);
});