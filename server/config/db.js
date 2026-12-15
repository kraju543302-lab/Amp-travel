const mysql = require('mysql2/promise');
const { env } = require('./env');

// Pool shared by every request. DECIMALs come back as numbers and DATE columns as 'YYYY-MM-DD' strings.
const pool = mysql.createPool({
  ...env.db,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  decimalNumbers: true,
  dateStrings: ['DATE'],
});

module.exports = pool;
