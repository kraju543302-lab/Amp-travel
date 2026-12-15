const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { env } = require('../config/env');
const { HttpError, EMAIL_REGEX, str } = require('../utils/helpers');

// Compared against when the email is unknown so response time does not reveal valid accounts.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

exports.login = async (req, res) => {
  const email = str(req.body.email).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  if (!EMAIL_REGEX.test(email) || !password) throw new HttpError(400, 'Email and password are required.');

  const [rows] = await pool.query('SELECT id, email, password_hash FROM admins WHERE email = ? LIMIT 1', [email]);
  const admin = rows[0];
  const ok = await bcrypt.compare(password, admin ? admin.password_hash : DUMMY_HASH);
  if (!admin || !ok) throw new HttpError(401, 'Invalid email or password.');

  const token = jwt.sign({ id: admin.id, email: admin.email }, env.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: env.jwtExpiresIn,
  });
  res.json({ token, admin: { id: admin.id, email: admin.email } });
};

exports.me = async (req, res) => {
  const [rows] = await pool.query('SELECT id, email FROM admins WHERE id = ? LIMIT 1', [req.admin.id]);
  if (!rows[0]) throw new HttpError(401, 'Account no longer exists.');
  res.json({ admin: rows[0] });
};
