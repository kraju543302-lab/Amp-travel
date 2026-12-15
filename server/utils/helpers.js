const fs = require('fs');
const path = require('path');

class HttpError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function parseJson(value, fallback) {
  if (value == null) return fallback;
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

const UPLOAD_ROOT = path.join(__dirname, '..', 'uploads');
const VEHICLE_UPLOAD_PREFIX = '/uploads/vehicles/';

// Delete an uploaded image from disk. Remote (placeholder) URLs and anything outside uploads/vehicles are ignored.
function removeUploadedFile(publicPath) {
  if (typeof publicPath !== 'string' || !publicPath.startsWith(VEHICLE_UPLOAD_PREFIX)) return;
  const file = path.join(UPLOAD_ROOT, 'vehicles', path.basename(publicPath));
  fs.unlink(file, () => {});
}

// Today's date in India as YYYY-MM-DD (used to reject past travel dates).
function todayIST() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
}

const PHONE_REGEX = /^(\+91[\s-]?)?[6-9]\d{9}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const str = (v) => (typeof v === 'string' ? v.trim() : '');

module.exports = {
  HttpError,
  asyncHandler,
  parseJson,
  removeUploadedFile,
  todayIST,
  PHONE_REGEX,
  EMAIL_REGEX,
  VEHICLE_UPLOAD_PREFIX,
  UPLOAD_ROOT,
  str,
};
