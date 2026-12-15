const pool = require('../config/db');

exports.stats = async (req, res) => {
  const [[vehicles]] = await pool.query(
    "SELECT COUNT(*) AS total, SUM(availability = 'available') AS available FROM vehicles"
  );
  const [[bookings]] = await pool.query("SELECT COUNT(*) AS newCount FROM bookings WHERE status = 'new'");
  const [[messages]] = await pool.query('SELECT COUNT(*) AS unread FROM contact_messages WHERE is_read = 0');
  const [recentBookings] = await pool.query('SELECT * FROM bookings ORDER BY created_at DESC, id DESC LIMIT 5');

  res.json({
    stats: {
      vehicles: Number(vehicles.total),
      availableVehicles: Number(vehicles.available || 0),
      newBookings: Number(bookings.newCount),
      unreadMessages: Number(messages.unread),
    },
    recentBookings,
  });
};
