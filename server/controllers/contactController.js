const pool = require('../config/db');
const { HttpError, EMAIL_REGEX, PHONE_REGEX, str } = require('../utils/helpers');

exports.create = async (req, res) => {
  const data = {
    name: str(req.body.name),
    phone: str(req.body.phone),
    email: str(req.body.email),
    message: str(req.body.message),
  };
  const errors = {};
  if (data.name.length < 2 || data.name.length > 100) errors.name = 'Enter your name.';
  if (!PHONE_REGEX.test(data.phone)) errors.phone = 'Enter a valid 10-digit mobile number.';
  if (data.email && (!EMAIL_REGEX.test(data.email) || data.email.length > 150)) errors.email = 'Enter a valid email address.';
  if (data.message.length < 10 || data.message.length > 2000) errors.message = 'Message must be 10 to 2000 characters.';
  if (Object.keys(errors).length) throw new HttpError(400, 'Please check the highlighted fields.', errors);

  await pool.query('INSERT INTO contact_messages (name, phone, email, message) VALUES (?, ?, ?, ?)', [
    data.name, data.phone, data.email || null, data.message,
  ]);
  res.status(201).json({ message: 'Message received.' });
};

exports.list = async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM contact_messages ORDER BY created_at DESC, id DESC LIMIT 500');
  res.json({ messages: rows });
};

exports.markRead = async (req, res) => {
  const [result] = await pool.query('UPDATE contact_messages SET is_read = 1 WHERE id = ?', [req.params.id]);
  if (!result.affectedRows) throw new HttpError(404, 'Message not found.');
  res.json({ message: 'Marked as read.' });
};

exports.remove = async (req, res) => {
  const [result] = await pool.query('DELETE FROM contact_messages WHERE id = ?', [req.params.id]);
  if (!result.affectedRows) throw new HttpError(404, 'Message not found.');
  res.json({ message: 'Message deleted.' });
};
