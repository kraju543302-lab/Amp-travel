const pool = require('../config/db');
const { HttpError, PHONE_REGEX, str, todayIST } = require('../utils/helpers');

const STATUSES = ['new', 'contacted', 'confirmed', 'completed', 'cancelled'];

// Public: customer submits a booking inquiry.
exports.create = async (req, res) => {
  const b = req.body;
  const errors = {};
  const data = {
    vehicle_id: Number(b.vehicle_id),
    customer_name: str(b.customer_name),
    phone: str(b.phone),
    pickup_location: str(b.pickup_location),
    destination: str(b.destination),
    travel_date: str(b.travel_date),
    pickup_time: str(b.pickup_time),
    passengers: Number(b.passengers),
    message: str(b.message),
  };

  if (!Number.isInteger(data.vehicle_id) || data.vehicle_id < 1) errors.vehicle_id = 'Please select a vehicle.';
  if (data.customer_name.length < 2 || data.customer_name.length > 100) errors.customer_name = 'Enter your name.';
  if (!PHONE_REGEX.test(data.phone)) errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  if (data.pickup_location.length < 3 || data.pickup_location.length > 200) errors.pickup_location = 'Enter the pickup location.';
  if (data.destination.length < 3 || data.destination.length > 200) errors.destination = 'Enter the destination.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.travel_date) || Number.isNaN(Date.parse(data.travel_date))) errors.travel_date = 'Select a valid travel date.';
  else if (data.travel_date < todayIST()) errors.travel_date = 'Travel date cannot be in the past.';
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(data.pickup_time)) errors.pickup_time = 'Select a valid pickup time.';
  if (!Number.isInteger(data.passengers) || data.passengers < 1 || data.passengers > 100) errors.passengers = 'Enter 1 to 100 passengers.';
  if (data.message.length > 1000) errors.message = 'Message must be 1000 characters or fewer.';

  let vehicle;
  if (!errors.vehicle_id) {
    const [rows] = await pool.query('SELECT id, name, model, seats, availability FROM vehicles WHERE id = ?', [data.vehicle_id]);
    vehicle = rows[0];
    if (!vehicle) errors.vehicle_id = 'That vehicle does not exist.';
    else if (vehicle.availability !== 'available') errors.vehicle_id = 'Sorry, this vehicle is not available right now.';
    else if (!errors.passengers && data.passengers > vehicle.seats) errors.passengers = `This vehicle seats only ${vehicle.seats} passengers.`;
  }

  if (Object.keys(errors).length) throw new HttpError(400, 'Please check the highlighted fields.', errors);

  await pool.query(
    `INSERT INTO bookings (vehicle_id, vehicle_name, customer_name, phone, pickup_location, destination, travel_date, pickup_time, passengers, message)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      vehicle.id, `${vehicle.name} ${vehicle.model || ''}`.trim(), data.customer_name, data.phone, data.pickup_location,
      data.destination, data.travel_date, `${data.pickup_time}:00`, data.passengers, data.message || null,
    ]
  );
  res.status(201).json({ message: 'Booking inquiry submitted.' });
};

// Admin
exports.list = async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM bookings ORDER BY created_at DESC, id DESC LIMIT 500');
  res.json({ bookings: rows });
};

exports.updateStatus = async (req, res) => {
  const status = str(req.body.status);
  if (!STATUSES.includes(status)) throw new HttpError(400, 'Invalid status.');
  const [result] = await pool.query('UPDATE bookings SET status = ? WHERE id = ?', [status, req.params.id]);
  if (!result.affectedRows) throw new HttpError(404, 'Booking not found.');
  res.json({ message: 'Status updated.' });
};

exports.remove = async (req, res) => {
  const [result] = await pool.query('DELETE FROM bookings WHERE id = ?', [req.params.id]);
  if (!result.affectedRows) throw new HttpError(404, 'Booking not found.');
  res.json({ message: 'Booking deleted.' });
};
