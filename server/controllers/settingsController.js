const pool = require('../config/db');
const { HttpError, EMAIL_REGEX, str } = require('../utils/helpers');

// Only these keys can be stored; max lengths protect the database and the UI.
const ALLOWED = {
  company_name: 60,
  tagline: 120,
  owner_name: 80,
  phone: 20,
  whatsapp: 20,
  email: 150,
  address: 300,
  map_embed_url: 1000,
  about_text: 1000,
  working_hours: 100,
};

exports.get = async (req, res) => {
  const [rows] = await pool.query('SELECT setting_key, setting_value FROM settings');
  const settings = {};
  rows.forEach((r) => {
    if (r.setting_key in ALLOWED) settings[r.setting_key] = r.setting_value ?? '';
  });
  res.json({ settings });
};

exports.update = async (req, res) => {
  const errors = {};
  const clean = {};

  for (const [key, max] of Object.entries(ALLOWED)) {
    if (req.body[key] === undefined) continue;
    const value = str(req.body[key]);
    if (value.length > max) errors[key] = `Must be ${max} characters or fewer.`;
    clean[key] = value;
  }

  if ('company_name' in clean && !clean.company_name) errors.company_name = 'Company name is required.';
  if ('email' in clean && !EMAIL_REGEX.test(clean.email)) errors.email = 'Enter a valid email address.';
  if ('phone' in clean && !/^\+?[\d\s-]{8,16}$/.test(clean.phone)) errors.phone = 'Enter a valid phone number.';
  if ('whatsapp' in clean) {
    clean.whatsapp = clean.whatsapp.replace(/\D/g, '');
    if (!/^\d{10,15}$/.test(clean.whatsapp)) errors.whatsapp = 'Enter the WhatsApp number with country code.';
  }
  // Only Google Maps embed URLs are accepted so the contact-page iframe cannot point elsewhere.
  if (clean.map_embed_url && !/^https:\/\/www\.google\.com\/maps\/embed/.test(clean.map_embed_url)) {
    errors.map_embed_url = 'Use the embed link from Google Maps (starts with https://www.google.com/maps/embed).';
  }

  if (Object.keys(errors).length) throw new HttpError(400, 'Please fix the highlighted fields.', errors);

  const entries = Object.entries(clean);
  for (const [key, value] of entries) {
    await pool.query(
      'INSERT INTO settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)',
      [key, value]
    );
  }
  res.json({ message: 'Settings saved.' });
};
