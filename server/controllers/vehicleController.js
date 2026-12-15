const pool = require('../config/db');
const { HttpError, parseJson, removeUploadedFile, str, VEHICLE_UPLOAD_PREFIX } = require('../utils/helpers');

const CATEGORIES = ['Hatchback', 'Sedan', 'SUV', 'Luxury Cars', 'Tempo Traveller', 'Mini Bus', 'Bus'];
const FUELS = ['Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid'];
const AVAILABILITY = ['available', 'booked', 'maintenance'];
const MAX_IMAGES = 6;

function serialize(row, { admin = false } = {}) {
  const vehicle = {
    id: row.id,
    name: row.name,
    model: row.model,
    category: row.category,
    seats: row.seats,
    luggage_capacity: row.luggage_capacity,
    ac: Boolean(row.ac),
    fuel_type: row.fuel_type,
    price_per_km: Number(row.price_per_km),
    driver_charges: Number(row.driver_charges),
    min_km: row.min_km,
    availability: row.availability,
    features: parseJson(row.features, []),
    images: parseJson(row.images, []),
    description: row.description || '',
    featured: Boolean(row.featured),
    created_at: row.created_at,
  };
  // The registration number is private: it is only ever sent to the logged-in owner.
  if (admin) vehicle.registration_number = row.registration_number;
  return vehicle;
}

const toBool = (v) => v === true || v === 'true' || v === '1' || v === 1;

function validateVehicle(body) {
  const errors = {};
  const data = {};

  data.name = str(body.name);
  if (data.name.length < 2 || data.name.length > 120) errors.name = 'Vehicle name must be 2 to 120 characters.';

  data.model = str(body.model);
  if (data.model.length > 120) errors.model = 'Model must be 120 characters or fewer.';

  data.category = str(body.category);
  if (!CATEGORIES.includes(data.category)) errors.category = 'Choose a valid category.';

  data.seats = Number(body.seats);
  if (!Number.isInteger(data.seats) || data.seats < 1 || data.seats > 100) errors.seats = 'Seats must be a whole number from 1 to 100.';

  data.luggage_capacity = str(body.luggage_capacity);
  if (data.luggage_capacity.length > 80) errors.luggage_capacity = 'Luggage capacity must be 80 characters or fewer.';

  data.ac = toBool(body.ac) ? 1 : 0;

  data.fuel_type = str(body.fuel_type);
  if (!FUELS.includes(data.fuel_type)) errors.fuel_type = 'Choose a valid fuel type.';

  data.price_per_km = Number(body.price_per_km);
  if (!Number.isFinite(data.price_per_km) || data.price_per_km <= 0 || data.price_per_km > 99999) errors.price_per_km = 'Price per km must be greater than 0.';

  data.driver_charges = Number(body.driver_charges);
  if (!Number.isFinite(data.driver_charges) || data.driver_charges < 0 || data.driver_charges > 99999) errors.driver_charges = 'Driver charges must be 0 or more.';

  data.min_km = Number(body.min_km);
  if (!Number.isInteger(data.min_km) || data.min_km < 0 || data.min_km > 5000) errors.min_km = 'Minimum km must be a whole number from 0 to 5000.';

  data.availability = str(body.availability) || 'available';
  if (!AVAILABILITY.includes(data.availability)) errors.availability = 'Choose a valid availability.';

  data.registration_number = str(body.registration_number).toUpperCase();
  if (!/^[A-Z0-9 -]{0,30}$/.test(data.registration_number)) errors.registration_number = 'Use letters, numbers, spaces and hyphens only (max 30).';

  const features = str(body.features)
    .split(/\r?\n/)
    .map((f) => f.trim())
    .filter(Boolean);
  if (features.length > 30 || features.some((f) => f.length > 80)) errors.features = 'Up to 30 features, 80 characters each.';
  data.features = features;

  data.description = str(body.description);
  if (data.description.length > 3000) errors.description = 'Description must be 3000 characters or fewer.';

  data.featured = toBool(body.featured) ? 1 : 0;

  return { errors, data };
}

const cleanupUploads = (files = []) => files.forEach((f) => removeUploadedFile(`${VEHICLE_UPLOAD_PREFIX}${f.filename}`));

/* ---------- Public ---------- */

exports.list = async (req, res) => {
  const where = [];
  const params = [];
  const { category, search, featured } = req.query;

  if (typeof category === 'string' && CATEGORIES.includes(category)) {
    where.push('category = ?');
    params.push(category);
  }
  if (typeof search === 'string' && search.trim()) {
    const like = `%${search.trim().replace(/[\\%_]/g, '\\$&')}%`;
    where.push('(name LIKE ? OR model LIKE ?)');
    params.push(like, like);
  }
  if (featured === '1' || featured === 'true') where.push('featured = 1');

  let limit = parseInt(req.query.limit, 10);
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) limit = 100;

  const sql = `SELECT * FROM vehicles ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
               ORDER BY (availability = 'available') DESC, featured DESC, created_at DESC LIMIT ${limit}`;
  const [rows] = await pool.query(sql, params);
  res.json({ vehicles: rows.map((r) => serialize(r)) });
};

exports.getOne = async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM vehicles WHERE id = ?', [req.params.id]);
  if (!rows[0]) throw new HttpError(404, 'Vehicle not found.');
  res.json({ vehicle: serialize(rows[0]) });
};

/* ---------- Admin ---------- */

exports.adminList = async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM vehicles ORDER BY created_at DESC');
  res.json({ vehicles: rows.map((r) => serialize(r, { admin: true })) });
};

exports.adminGetOne = async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM vehicles WHERE id = ?', [req.params.id]);
  if (!rows[0]) throw new HttpError(404, 'Vehicle not found.');
  res.json({ vehicle: serialize(rows[0], { admin: true }) });
};

exports.create = async (req, res) => {
  const files = req.files || [];
  const { errors, data } = validateVehicle(req.body);
  if (Object.keys(errors).length) {
    cleanupUploads(files);
    throw new HttpError(400, 'Please fix the highlighted fields.', errors);
  }

  const images = files.map((f) => `${VEHICLE_UPLOAD_PREFIX}${f.filename}`);
  try {
    const [result] = await pool.query(
      `INSERT INTO vehicles (name, model, category, seats, luggage_capacity, ac, fuel_type, price_per_km, driver_charges, min_km,
                             availability, registration_number, features, images, description, featured)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.name, data.model, data.category, data.seats, data.luggage_capacity, data.ac, data.fuel_type,
        data.price_per_km, data.driver_charges, data.min_km, data.availability, data.registration_number,
        JSON.stringify(data.features), JSON.stringify(images), data.description, data.featured,
      ]
    );
    const [rows] = await pool.query('SELECT * FROM vehicles WHERE id = ?', [result.insertId]);
    res.status(201).json({ vehicle: serialize(rows[0], { admin: true }) });
  } catch (err) {
    cleanupUploads(files);
    throw err;
  }
};

exports.update = async (req, res) => {
  const files = req.files || [];
  const [rows] = await pool.query('SELECT * FROM vehicles WHERE id = ?', [req.params.id]);
  if (!rows[0]) {
    cleanupUploads(files);
    throw new HttpError(404, 'Vehicle not found.');
  }

  const current = parseJson(rows[0].images, []);
  const { errors, data } = validateVehicle(req.body);

  // Only images that already belong to this vehicle can be kept; anything else in the payload is ignored.
  const requested = parseJson(req.body.existing_images, []);
  const kept = Array.isArray(requested) ? current.filter((img) => requested.includes(img)) : current;
  const added = files.map((f) => `${VEHICLE_UPLOAD_PREFIX}${f.filename}`);
  if (kept.length + added.length > MAX_IMAGES) errors.images = `A vehicle can have at most ${MAX_IMAGES} images.`;

  if (Object.keys(errors).length) {
    cleanupUploads(files);
    throw new HttpError(400, 'Please fix the highlighted fields.', errors);
  }

  const images = [...kept, ...added];
  try {
    await pool.query(
      `UPDATE vehicles SET name=?, model=?, category=?, seats=?, luggage_capacity=?, ac=?, fuel_type=?, price_per_km=?,
              driver_charges=?, min_km=?, availability=?, registration_number=?, features=?, images=?, description=?, featured=?
       WHERE id = ?`,
      [
        data.name, data.model, data.category, data.seats, data.luggage_capacity, data.ac, data.fuel_type,
        data.price_per_km, data.driver_charges, data.min_km, data.availability, data.registration_number,
        JSON.stringify(data.features), JSON.stringify(images), data.description, data.featured, req.params.id,
      ]
    );
  } catch (err) {
    cleanupUploads(files);
    throw err;
  }

  current.filter((img) => !kept.includes(img)).forEach(removeUploadedFile);
  const [updated] = await pool.query('SELECT * FROM vehicles WHERE id = ?', [req.params.id]);
  res.json({ vehicle: serialize(updated[0], { admin: true }) });
};

// Fast edits from the vehicle table: price and/or availability only.
exports.quickUpdate = async (req, res) => {
  const sets = [];
  const params = [];

  if (req.body.price_per_km !== undefined) {
    const price = Number(req.body.price_per_km);
    if (!Number.isFinite(price) || price <= 0 || price > 99999) throw new HttpError(400, 'Price per km must be greater than 0.');
    sets.push('price_per_km = ?');
    params.push(price);
  }
  if (req.body.availability !== undefined) {
    if (!AVAILABILITY.includes(req.body.availability)) throw new HttpError(400, 'Invalid availability.');
    sets.push('availability = ?');
    params.push(req.body.availability);
  }
  if (!sets.length) throw new HttpError(400, 'Nothing to update.');

  const [result] = await pool.query(`UPDATE vehicles SET ${sets.join(', ')} WHERE id = ?`, [...params, req.params.id]);
  if (!result.affectedRows) throw new HttpError(404, 'Vehicle not found.');
  res.json({ message: 'Updated.' });
};

exports.remove = async (req, res) => {
  const [rows] = await pool.query('SELECT images FROM vehicles WHERE id = ?', [req.params.id]);
  if (!rows[0]) throw new HttpError(404, 'Vehicle not found.');
  await pool.query('DELETE FROM vehicles WHERE id = ?', [req.params.id]);
  parseJson(rows[0].images, []).forEach(removeUploadedFile);
  res.json({ message: 'Vehicle deleted.' });
};
