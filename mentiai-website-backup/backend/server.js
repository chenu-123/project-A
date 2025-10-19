const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const fs = require("fs-extra");
const path = require("path");
const bcrypt = require("bcrypt");
const rateLimit = require("express-rate-limit");

const app = express();
const PORT = process.env.PORT || 3000;

// Enhanced middleware
app.use(cors({
  origin: ["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:5173"],
  credentials: true
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Rate limiting
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: { success: false, message: "Too many login attempts, try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});

const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // limit each IP to 3 signup attempts per hour
  message: { success: false, message: "Too many signup attempts, try again later." },
});

// File paths
const studentsFile = path.join(__dirname, "students.json");
const adminsFile = path.join(__dirname, "admins.json");

// Admin access key (in production, this should be in environment variables)
const ADMIN_ACCESS_KEY = process.env.ADMIN_KEY || "MentiAI_Admin_2024!";

// ================== UTILITY FUNCTIONS ==================

async function getStudents() {
  try {
    if (await fs.pathExists(studentsFile)) {
      return await fs.readJson(studentsFile);
    }
    return [];
  } catch (error) {
    console.error("Error reading students file:", error);
    return [];
  }
}

async function saveStudents(students) {
  try {
    await fs.writeJson(studentsFile, students, { spaces: 2 });
  } catch (error) {
    console.error("Error saving students file:", error);
    throw error;
  }
}

async function getAdmins() {
  try {
    if (await fs.pathExists(adminsFile)) {
      return await fs.readJson(adminsFile);
    }
    return [];
  } catch (error) {
    console.error("Error reading admins file:", error);
    return [];
  }
}

async function saveAdmins(admins) {
  try {
    await fs.writeJson(adminsFile, admins, { spaces: 2 });
  } catch (error) {
    console.error("Error saving admins file:", error);
    throw error;
  }
}

// Enhanced validation functions
function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function validatePassword(password) {
  // At least 8 characters, one special character
  const passwordRegex = /^(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/;
  return passwordRegex.test(password);
}

function validateName(name) {
  return name && name.trim().length >= 2 && /^[a-zA-Z\s]+$/.test(name.trim());
}

function validateUsername(username) {
  return username && username.trim().length >= 8 && /^[a-zA-Z0-9_]+$/.test(username.trim());
}

// ================== STUDENT ROUTES ==================

// Student Signup
app.post("/api/student/signup", signupLimiter, async (req, res) => {
  try {
    const { firstName, lastName, email, username, password, confirmPassword } = req.body;

    // Enhanced validation
    const errors = {};

    if (!validateName(firstName)) {
      errors.firstName = "First name must be at least 2 characters and contain only letters.";
    }

    if (!validateName(lastName)) {
      errors.lastName = "Last name must be at least 2 characters and contain only letters.";
    }

    if (!validateEmail(email)) {
      errors.email = "Please enter a valid email address.";
    }

    if (!validateUsername(username)) {
      errors.username = "Username must be at least 8 characters and contain only letters, numbers, and underscores.";
    }

    if (!validatePassword(password)) {
      errors.password = "Password must be at least 8 characters long and contain at least one special character.";
    }

    if (password !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match.";
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ success: false, errors });
    }

    const students = await getStudents();

    // Check for existing user
    const existingStudent = students.find(s => 
      s.username.toLowerCase() === username.toLowerCase() || 
      s.email.toLowerCase() === email.toLowerCase()
    );

    if (existingStudent) {
      if (existingStudent.username.toLowerCase() === username.toLowerCase()) {
        return res.status(409).json({ 
          success: false, 
          errors: { username: "Username already exists." }
        });
      } else {
        return res.status(409).json({ 
          success: false, 
          errors: { email: "Email already exists." }
        });
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create new student
    const newStudent = {
      id: Date.now().toString(),
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      email: email.toLowerCase().trim(),
      username: username.trim(),
      password: hashedPassword,
      created_at: new Date().toISOString(),
      verified: false
    };

    students.push(newStudent);
    await saveStudents(students);

    console.log(`New student registered: ${username} (${email})`);

    res.status(201).json({ 
      success: true, 
      message: "Account created successfully! You can now log in." 
    });

  } catch (error) {
    console.error("Student signup error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Internal server error. Please try again later." 
    });
  }
});

// Student Login
app.post("/api/student/login", loginLimiter, async (req, res) => {
  try {
    const { username, password, remember } = req.body;

    if (!username || !password) {
      return res.status(400).json({ 
        success: false, 
        message: "Username/email and password are required." 
      });
    }

    const students = await getStudents();

    const student = students.find(s => 
      s.username.toLowerCase() === username.toLowerCase() || 
      s.email.toLowerCase() === username.toLowerCase()
    );

    if (!student) {
      return res.status(401).json({ 
        success: false, 
        message: "Invalid username/email or password." 
      });
    }

    const validPassword = await bcrypt.compare(password, student.password);
    if (!validPassword) {
      return res.status(401).json({ 
        success: false, 
        message: "Invalid username/email or password." 
      });
    }

    // Update last login
    student.last_login = new Date().toISOString();
    await saveStudents(students);

    console.log(`Student logged in: ${student.username}`);

    res.json({ 
      success: true, 
      message: "Login successful!",
      user: {
        id: student.id,
        firstName: student.first_name,
        lastName: student.last_name,
        username: student.username,
        email: student.email
      }
    });

  } catch (error) {
    console.error("Student login error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Internal server error. Please try again later." 
    });
  }
});

// ================== ADMIN ROUTES ==================

// Admin Signup
app.post("/api/admin/signup", signupLimiter, async (req, res) => {
  try {
    const { firstName, lastName, email, username, password, confirmPassword, adminKey } = req.body;

    // Validate admin key first
    if (adminKey !== ADMIN_ACCESS_KEY) {
      return res.status(403).json({ 
        success: false, 
        errors: { adminKey: "Invalid administrator access key." }
      });
    }

    // Enhanced validation (same as student)
    const errors = {};

    if (!validateName(firstName)) {
      errors.firstName = "First name must be at least 2 characters and contain only letters.";
    }

    if (!validateName(lastName)) {
      errors.lastName = "Last name must be at least 2 characters and contain only letters.";
    }

    if (!validateEmail(email)) {
      errors.email = "Please enter a valid email address.";
    }

    if (!validateUsername(username)) {
      errors.username = "Username must be at least 8 characters and contain only letters, numbers, and underscores.";
    }

    if (!validatePassword(password)) {
      errors.password = "Password must be at least 8 characters long and contain at least one special character.";
    }

    if (password !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match.";
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ success: false, errors });
    }

    const admins = await getAdmins();

    // Check for existing admin
    const existingAdmin = admins.find(a => 
      a.username.toLowerCase() === username.toLowerCase() || 
      a.email.toLowerCase() === email.toLowerCase()
    );

    if (existingAdmin) {
      if (existingAdmin.username.toLowerCase() === username.toLowerCase()) {
        return res.status(409).json({ 
          success: false, 
          errors: { username: "Username already exists." }
        });
      } else {
        return res.status(409).json({ 
          success: false, 
          errors: { email: "Email already exists." }
        });
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create new admin
    const newAdmin = {
      id: Date.now().toString(),
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      email: email.toLowerCase().trim(),
      username: username.trim(),
      password: hashedPassword,
      created_at: new Date().toISOString(),
      role: "admin"
    };

    admins.push(newAdmin);
    await saveAdmins(admins);

    console.log(`New admin registered: ${username} (${email})`);

    res.status(201).json({ 
      success: true, 
      message: "Administrator account created successfully! You can now log in." 
    });

  } catch (error) {
    console.error("Admin signup error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Internal server error. Please try again later." 
    });
  }
});

// Admin Login
app.post("/api/admin/login", loginLimiter, async (req, res) => {
  try {
    const { username, password, remember } = req.body;

    if (!username || !password) {
      return res.status(400).json({ 
        success: false, 
        message: "Username/email and password are required." 
      });
    }

    const admins = await getAdmins();

    const admin = admins.find(a => 
      a.username.toLowerCase() === username.toLowerCase() || 
      a.email.toLowerCase() === username.toLowerCase()
    );

    if (!admin) {
      return res.status(401).json({ 
        success: false, 
        message: "Invalid username/email or password." 
      });
    }

    const validPassword = await bcrypt.compare(password, admin.password);
    if (!validPassword) {
      return res.status(401).json({ 
        success: false, 
        message: "Invalid username/email or password." 
      });
    }

    // Update last login
    admin.last_login = new Date().toISOString();
    await saveAdmins(admins);

    console.log(`Admin logged in: ${admin.username}`);

    res.json({ 
      success: true, 
      message: "Login successful!",
      user: {
        id: admin.id,
        firstName: admin.first_name,
        lastName: admin.last_name,
        username: admin.username,
        email: admin.email,
        role: "admin"
      }
    });

  } catch (error) {
    console.error("Admin login error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Internal server error. Please try again later." 
    });
  }
});

// ================== UTILITY ROUTES ==================

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() });
});

// Get user counts (for admin dashboard)
app.get("/api/stats", async (req, res) => {
  try {
    const students = await getStudents();
    const admins = await getAdmins();
    
    res.json({
      students: students.length,
      admins: admins.length,
      total: students.length + admins.length
    });
  } catch (error) {
    res.status(500).json({ error: "Unable to fetch stats" });
  }
});

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static('public'));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ 
    success: false, 
    message: 'Internal server error' 
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    success: false, 
    message: 'Endpoint not found' 
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`👥 Stats endpoint: http://localhost:${PORT}/api/stats`);
});

module.exports = app;