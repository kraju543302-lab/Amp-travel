const pool = require('../config/db');
const { HttpError, str } = require('../utils/helpers');

function validate(body) {
  const errors = {};
  const data = {
    title: str(body.title),
    description: str(body.description),
    icon: str(body.icon) || 'Car',
    sort_order: Number.isFinite(Number(body.sort_order)) ? Math.trunc(Number(body.sort_order)) : 0,
    active: body.active === true || body.active === 'true' || body.active === 1 ? 1 : 0,
  };
  if (data.title.length < 2 || data.title.length > 120) errors.title = 'Title must be 2 to 120 characters.';
  if (data.description.length < 5 || data.description.length > 500) errors.description = 'Description must be 5 to 500 characters.';
  if (!/^[A-Za-z]{2,40}$/.test(data.icon)) errors.icon = 'Invalid icon.';
  if (Math.abs(data.sort_order) > 100000) errors.sort_order = 'Order is out of range.';
  return { errors, data };
}

exports.list = async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM services WHERE active = 1 ORDER BY sort_order, id');
  res.json({ services: rows });
};

exports.adminList = async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM services ORDER BY sort_order, id');
  res.json({ services: rows });
};

exports.create = async (req, res) => {
  const { errors, data } = validate(req.body);
  if (Object.keys(errors).length) throw new HttpError(400, 'Please fix the highlighted fields.', errors);
  const [result] = await pool.query(
    'INSERT INTO services (title, description, icon, sort_order, active) VALUES (?, ?, ?, ?, ?)',
    [data.title, data.description, data.icon, data.sort_order, data.active]
  );
  res.status(201).json({ service: { id: result.insertId, ...data } });
};

exports.update = async (req, res) => {
  const { errors, data } = validate(req.body);
  if (Object.keys(errors).length) throw new HttpError(400, 'Please fix the highlighted fields.', errors);
  const [result] = await pool.query(
    'UPDATE services SET title = ?, description = ?, icon = ?, sort_order = ?, active = ? WHERE id = ?',
    [data.title, data.description, data.icon, data.sort_order, data.active, req.params.id]
  );
  if (!result.affectedRows) throw new HttpError(404, 'Service not found.');
  res.json({ service: { id: Number(req.params.id), ...data } });
};

exports.remove = async (req, res) => {
  const [result] = await pool.query('DELETE FROM services WHERE id = ?', [req.params.id]);
  if (!result.affectedRows) throw new HttpError(404, 'Service not found.');
  res.json({ message: 'Service deleted.' });
};
