const express = require('express');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');
const bcrypt = require('bcrypt');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Path to JSON file
const USERS_FILE = path.join(__dirname, 'users.json');

// Handle signup
app.post('/signup', async (req, res) => {
    const { fName, lName, email, uname, password } = req.body;

    if (!fName || !lName || !email || !uname || !password) {
        return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    try {
        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Read existing users
        let users = [];
        if (fs.existsSync(USERS_FILE)) {
            const data = fs.readFileSync(USERS_FILE, 'utf-8');
            users = data ? JSON.parse(data) : [];
        }

        // Check for existing username or email
        if (users.some(u => u.uname === uname || u.email === email)) {
            return res.status(400).json({ success: false, message: 'Username or email already exists' });
        }

        // Add new user
        users.push({ fName, lName, email, uname, password: hashedPassword });

        // Save to file
        fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));

        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
