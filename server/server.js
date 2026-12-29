const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path');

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


app.listen(3000, () => console.log('http://localhost:3000'));