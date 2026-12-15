/* Creates the database, tables, first admin account and starter data. Safe to re-run. */
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
const { env } = require('../config/env');

const SERVICES = [
  ['Local Taxi Service', 'Quick, reliable city rides with hourly and full-day packages for shopping, meetings and errands.', 'Car'],
  ['Outstation Taxi Service', 'Comfortable cabs for intercity travel with experienced drivers who know the highways.', 'MapPinned'],
  ['Airport Pickup and Drop', 'Punctual airport and railway station transfers, with flight tracking and meet-and-greet.', 'Plane'],
  ['One-Way and Round Trips', 'Pay only for what you need: affordable one-way drops or flexible round trips.', 'Route'],
  ['Family Tours', 'Spacious, safe vehicles for pilgrimages, holidays and family get-togethers.', 'Users'],
  ['Corporate Transportation', 'Staff transport, client pickups and monthly rental plans for businesses.', 'Briefcase'],
  ['Wedding Car Rental', 'Decorated cars, luxury vehicles and guest transport for baraats and wedding functions.', 'Heart'],
  ['All India Tour Packages', 'Custom multi-day tours covering heritage, hills, beaches and pilgrimage circuits.', 'Globe'],
  ['Tempo Traveller Rental', '9 to 17 seater tempo travellers with push-back seats, ideal for group travel.', 'Truck'],
  ['Bus Rental', 'Mini buses and full-size coaches for school trips, events, and large group tours.', 'Bus'],
];

const SETTINGS = {
  company_name: 'AMP TRAVELS',
  tagline: 'Your Journey, Our Responsibility.',
  owner_name: 'Owner Name',
  phone: '+91 98765 43210',
  whatsapp: '919876543210',
  email: 'info@amptravels.in',
  address: '123, Main Road, Your City, India - 000000',
  map_embed_url: '',
  about_text:
    'AMP TRAVELS is a trusted travel and vehicle rental company offering safe, comfortable and affordable journeys across India. From airport transfers to all-India tours, we take responsibility for every kilometre.',
  working_hours: 'Open 24 x 7',
};

const img = (seed) => [`https://picsum.photos/seed/${seed}-1/900/600`, `https://picsum.photos/seed/${seed}-2/900/600`, `https://picsum.photos/seed/${seed}-3/900/600`];

// name, model, category, seats, luggage, ac, fuel, price/km, driver/day, min km, featured, features, description
const VEHICLES = [
  ['Maruti Suzuki Swift', 'VXi 2023', 'Hatchback', 4, '2 medium bags', 1, 'CNG', 9, 300, 250, 0, ['Air conditioning', 'Music system', 'Power windows', 'Child lock'], 'Compact and fuel-efficient, perfect for city rides and short trips.'],
  ['Maruti Suzuki Dzire', 'ZXi 2023', 'Sedan', 4, '3 medium bags', 1, 'Petrol', 11, 300, 250, 1, ['Air conditioning', 'Spacious boot', 'Music system', 'USB charging'], 'A comfortable sedan for airport transfers and outstation trips.'],
  ['Toyota Innova Crysta', '2.4 GX 2023', 'SUV', 7, '4 large bags', 1, 'Diesel', 18, 500, 300, 1, ['Dual AC', 'Reclining seats', 'Music system', 'USB charging', 'Roof carrier on request'], 'The family favourite: roomy, smooth and ideal for long journeys.'],
  ['Mahindra Scorpio', 'S11 2022', 'SUV', 7, '3 large bags', 1, 'Diesel', 16, 500, 300, 0, ['Air conditioning', 'High ground clearance', 'Music system'], 'A rugged SUV that handles hills and rough roads with ease.'],
  ['Mercedes-Benz E-Class', 'E 200 2022', 'Luxury Cars', 4, '3 large bags', 1, 'Petrol', 45, 1000, 200, 1, ['Leather seats', 'Dual-zone climate control', 'Chauffeur in uniform', 'Complimentary water'], 'Arrive in style for weddings, corporate events and VIP transfers.'],
  ['Force Tempo Traveller', '12 Seater 2022', 'Tempo Traveller', 12, '6 large bags', 1, 'Diesel', 24, 700, 300, 1, ['Push-back seats', 'Roof AC vents', 'Music system', 'Reading lights', 'Luggage carrier'], 'Ideal for family groups and corporate outings.'],
  ['Force Tempo Traveller', '17 Seater 2021', 'Tempo Traveller', 17, '8 large bags', 1, 'Diesel', 28, 800, 300, 0, ['Push-back seats', 'Roof AC vents', 'Music system', 'Luggage carrier'], 'Seats a large group with comfort on long trips.'],
  ['Tata Starbus Mini Coach', '26 Seater 2021', 'Mini Bus', 26, 'Large luggage bay', 1, 'Diesel', 38, 1000, 300, 0, ['Air conditioning', 'Push-back seats', 'PA system', 'Large luggage bay'], 'A mid-size coach for weddings, school trips and group tours.'],
  ['Volvo Luxury Coach', '45 Seater 2020', 'Bus', 45, 'Under-floor luggage bay', 1, 'Diesel', 55, 1500, 300, 0, ['Air conditioning', 'Reclining seats', 'Entertainment system', 'Under-floor luggage bay'], 'Full-size coach for large groups and long-distance tours.'],
];

async function main() {
  const dbName = env.db.database;
  if (!/^[A-Za-z0-9_]+$/.test(dbName)) throw new Error('DB_NAME may only contain letters, numbers and underscores.');

  const conn = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    multipleStatements: true,
    charset: 'utf8mb4',
  });

  try {
    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await conn.query(`USE \`${dbName}\``);
    await conn.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
    console.log('Tables ready.');

    // Admin account
    const adminPassword = env.admin.password;
    if (!adminPassword || adminPassword.length < 8) {
      throw new Error('Set ADMIN_PASSWORD (at least 8 characters) in .env before running db:init.');
    }
    const [admins] = await conn.query('SELECT id FROM admins WHERE email = ?', [env.admin.email]);
    if (admins.length === 0) {
      const hash = await bcrypt.hash(adminPassword, 12);
      await conn.query('INSERT INTO admins (email, password_hash) VALUES (?, ?)', [env.admin.email, hash]);
      console.log(`Admin created: ${env.admin.email}`);
    } else {
      console.log(`Admin ${env.admin.email} already exists (password unchanged).`);
    }

    // Settings (never overwrite what the owner already edited)
    for (const [key, value] of Object.entries(SETTINGS)) {
      await conn.query('INSERT IGNORE INTO settings (setting_key, setting_value) VALUES (?, ?)', [key, value]);
    }

    // Services
    const [[{ serviceCount }]] = await conn.query('SELECT COUNT(*) AS serviceCount FROM services');
    if (serviceCount === 0) {
      for (const [i, [title, description, icon]] of SERVICES.entries()) {
        await conn.query('INSERT INTO services (title, description, icon, sort_order) VALUES (?, ?, ?, ?)', [title, description, icon, i + 1]);
      }
      console.log(`Inserted ${SERVICES.length} services.`);
    }

    // Sample vehicles with placeholder photos (replace via the admin dashboard)
    const [[{ vehicleCount }]] = await conn.query('SELECT COUNT(*) AS vehicleCount FROM vehicles');
    if (vehicleCount === 0 && env.seedSampleVehicles) {
      for (const [i, v] of VEHICLES.entries()) {
        const [name, model, category, seats, luggage, ac, fuel, price, driver, minKm, featured, features, description] = v;
        await conn.query(
          `INSERT INTO vehicles (name, model, category, seats, luggage_capacity, ac, fuel_type, price_per_km, driver_charges, min_km, availability, features, images, description, featured)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'available', ?, ?, ?, ?)`,
          [name, model, category, seats, luggage, ac, fuel, price, driver, minKm, JSON.stringify(features), JSON.stringify(img(`amp-${i + 1}`)), description, featured]
        );
      }
      console.log(`Inserted ${VEHICLES.length} sample vehicles (placeholder photos). Edit or delete them from the admin dashboard.`);
    }

    console.log('Database initialised successfully.');
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error('db:init failed:', err.message);
  process.exit(1);
});
