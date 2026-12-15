require('dotenv').config();

const isProd = process.env.NODE_ENV === 'production';

const env = {
  isProd,
  port: Number(process.env.PORT) || 5000,
  clientUrls: (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'amp_travels',
  },
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  admin: {
    email: (process.env.ADMIN_EMAIL || 'owner@amptravels.in').toLowerCase(),
    password: process.env.ADMIN_PASSWORD || '',
  },
  seedSampleVehicles: process.env.SEED_SAMPLE_VEHICLES !== 'false',
};

// Refuse to run with a missing or weak signing secret: anyone could forge admin tokens.
function assertSecureConfig() {
  const weak = !env.jwtSecret || env.jwtSecret.length < 32 || env.jwtSecret.startsWith('replace-this');
  if (weak) {
    const msg = 'JWT_SECRET must be set to a random string of at least 32 characters (see .env.example).';
    if (isProd) {
      console.error(`FATAL: ${msg}`);
      process.exit(1);
    }
    console.warn(`WARNING: ${msg}`);
    if (!env.jwtSecret) env.jwtSecret = require('crypto').randomBytes(32).toString('hex'); // dev only, resets on restart
  }
}

module.exports = { env, assertSecureConfig };
