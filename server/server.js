const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path');
const crypto = require('crypto');


const app = express();
const sessions = new Map(); // token -> logged-in user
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
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: 'Enter email and password' });
  }

  const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
  const user = rows[0];
  if (!user) {
    return res.status(401).json({ message: 'Wrong email or password' });
  }

  const [salt, savedHash] = user.password_hash.split(':');
  const hash = crypto.scryptSync(password, salt, 64);
  if (!crypto.timingSafeEqual(hash, Buffer.from(savedHash, 'hex'))) {
    return res.status(401).json({ message: 'Wrong email or password' });
  }

  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { id: user.id, role: user.role });
  res.cookie('token', token, { httpOnly: true, sameSite: 'strict' });
  res.json({ full_name: user.full_name, role: user.role });
});


function getToken(req) {
  const match = (req.headers.cookie || '').match(/(?:^|; )token=([^;]+)/);
  return match ? match[1] : null;
}

app.get('/api/me', (req, res) => {
  const user = sessions.get(getToken(req));
  if (!user) {
    return res.status(401).json({ message: 'Not logged in' });
  }
  res.json(user);
});

app.post('/api/logout', (req, res) => {
  sessions.delete(getToken(req));
  res.clearCookie('token');
  res.json({ message: 'Logged out' });
});


app.post('/api/bookings', async (req, res) => {
  const user = sessions.get(getToken(req));
  if (!user) return res.status(401).json({ message: 'Please log in first' });

  const { suit_id, rental_date, return_date, delivery } = req.body || {};
  const start = new Date(rental_date);
  const end = new Date(return_date);

  if (!suit_id || isNaN(start) || isNaN(end) || !['pickup', 'delivery'].includes(delivery)) {
    return res.status(400).json({ message: 'Fill all fields' });
  }
  if (end < start) {   
    return res.status(400).json({ message: 'Return date is before rental date' });
  }

  const [suits] = await db.query('SELECT * FROM suits WHERE id = ?', [suit_id]);
  if (!suits[0]) return res.status(404).json({ message: 'Suit not found' });

  const [taken] = await db.query(
    `SELECT id FROM bookings WHERE suit_id = ? AND status <> 'cancelled'
     AND rental_date <= ? AND return_date >= ?`,
    [suit_id, return_date, rental_date]
  );
  if (taken.length > 0) {
    return res.status(409).json({ message: 'Suit is already booked for those dates' });
  }

  const days = Math.max(1, (end - start) / (1000 * 60 * 60 * 24));
  const total = days * suits[0].price_per_day;  

  await db.query(
    `INSERT INTO bookings (user_id, suit_id, rental_date, return_date, delivery, total_price)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [user.id, suit_id, rental_date, return_date, delivery, total]   // 3
  );
  res.status(201).json({ message: 'Booked', total });
});

app.listen(3000, () => console.log('http://localhost:3000'));