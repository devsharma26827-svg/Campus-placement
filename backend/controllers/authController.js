const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// Register a new user (student or recruiter)
exports.register = async (req, res) => {
  const { role, name, email, password } = req.body;

  try {
    if (!email || !password || !role) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // Role specific logic
    let table = role === 'student' ? 'students' : 'recruiters';
    
    // Check if user already exists
    const existingUser = await db.query(`SELECT * FROM ${table} WHERE email = ?`, [email]);
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    let insertId;
    if (role === 'student') {
      if (!name) return res.status(400).json({ message: 'Name is required for students' });
      const result = await db.query(
        'INSERT INTO students (name, email, password) VALUES (?, ?, ?)',
        [name, email, hashedPassword]
      );
      insertId = result.rows.insertId;
    } else {
      const result = await db.query(
        'INSERT INTO recruiters (email, password) VALUES (?, ?)',
        [email, hashedPassword]
      );
      insertId = result.rows.insertId;
    }

    // Create JWT
    const payload = {
      id: insertId,
      role: role
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1d' });

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: insertId,
        email: email,
        name: role === 'student' ? name : undefined,
        role: role
      }
    });

  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

// Login user
exports.login = async (req, res) => {
  const { role, email, password } = req.body;

  try {
    if (!email || !password || !role) {
      return res.status(400).json({ message: 'Please provide email, password and role' });
    }

    let table = role === 'student' ? 'students' : 'recruiters';
    
    // Find user
    const user = await db.query(`SELECT * FROM ${table} WHERE email = ?`, [email]);
    if (user.rows.length === 0) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Compare passwords
    const isMatch = await bcrypt.compare(password, user.rows[0].password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Create JWT
    const payload = {
      id: user.rows[0].id,
      role: role
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1d' });

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.rows[0].id,
        email: user.rows[0].email,
        name: user.rows[0].name || undefined,
        role: role
      }
    });

  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server Error' });
  }
};
