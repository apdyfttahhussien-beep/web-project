const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
const db = mysql.createPool({
  host: 'localhost',
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
   allowPublicKeyRetrieval: true
  
});

app.get('/', (req, res) => {
  res.send('Server is working');
});
app.get('/api/suits', async (req, res) => {
  const [rows] = await db.query('SELECT * FROM suits');
  res.json(rows);
});


app.listen(3000, () => console.log('http://localhost:3000'));