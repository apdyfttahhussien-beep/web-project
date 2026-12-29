const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path');
const crypto = require('crypto');

const app = express();
const db = mysql.createPool({
  host: 'localhost',
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
   allowPublicKeyRetrieval: true
  
});

app.use(express.static(path.join(__dirname, '..', 'public')));
app.get('/api/suits', async (req, res) => {
  const [rows] = await db.query('SELECT * FROM suits');
  res.json(rows);
});
app.use(express.json()); // lets the server read JSON sent to it

app.post('/api/register', async (req, res) => {
  const { full_name, email, password } = req.body || {};

  if (!full_name || !email || !password || password.length < 8) {
    return res.status(400).json({ message: 'Fill all fields. Password needs 8+ characters.' });
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');

  try {
    await db.query(
      'INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)',
      [full_name, email, salt + ':' + hash ]
    );
    res.status(201).json({ message: 'Account created' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Email already registered' });
    }
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});


app.listen(3000, () => console.log('http://localhost:3000'));