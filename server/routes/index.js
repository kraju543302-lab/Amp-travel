const express = require('express');
const rateLimit = require('express-rate-limit');

const { requireAdmin } = require('../middleware/auth');
const { uploadVehicleImages } = require('../middleware/upload');
const { asyncHandler: wrap } = require('../utils/helpers');

const auth = require('../controllers/authController');
const vehicles = require('../controllers/vehicleController');
const services = require('../controllers/serviceController');
const bookings = require('../controllers/bookingController');
const contact = require('../controllers/contactController');
const settings = require('../controllers/settingsController');
const admin = require('../controllers/adminController');

const router = express.Router();

const limiter = (max, windowMinutes, message) =>
  rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message },
  });

const loginLimiter = limiter(10, 15, 'Too many login attempts. Please try again in 15 minutes.');
const formLimiter = limiter(15, 15, 'Too many submissions. Please try again later.');

// Auth
router.post('/auth/login', loginLimiter, wrap(auth.login));
router.get('/auth/me', requireAdmin, wrap(auth.me));

// Public content
router.get('/settings', wrap(settings.get));
router.get('/services', wrap(services.list));
router.get('/vehicles', wrap(vehicles.list));
router.post('/bookings', formLimiter, wrap(bookings.create));
router.post('/contact', formLimiter, wrap(contact.create));

// Admin only (declared before '/vehicles/:id' so "admin" is not treated as an id)
router.get('/admin/stats', requireAdmin, wrap(admin.stats));
router.get('/vehicles/admin/all', requireAdmin, wrap(vehicles.adminList));
router.get('/vehicles/admin/:id(\\d+)', requireAdmin, wrap(vehicles.adminGetOne));
router.post('/vehicles', requireAdmin, uploadVehicleImages, wrap(vehicles.create));
router.put('/vehicles/:id(\\d+)', requireAdmin, uploadVehicleImages, wrap(vehicles.update));
router.patch('/vehicles/:id(\\d+)/quick', requireAdmin, wrap(vehicles.quickUpdate));
router.delete('/vehicles/:id(\\d+)', requireAdmin, wrap(vehicles.remove));

router.get('/vehicles/:id(\\d+)', wrap(vehicles.getOne));

router.get('/services/admin/all', requireAdmin, wrap(services.adminList));
router.post('/services', requireAdmin, wrap(services.create));
router.put('/services/:id(\\d+)', requireAdmin, wrap(services.update));
router.delete('/services/:id(\\d+)', requireAdmin, wrap(services.remove));

router.get('/bookings', requireAdmin, wrap(bookings.list));
router.patch('/bookings/:id(\\d+)', requireAdmin, wrap(bookings.updateStatus));
router.delete('/bookings/:id(\\d+)', requireAdmin, wrap(bookings.remove));

router.get('/contact', requireAdmin, wrap(contact.list));
router.patch('/contact/:id(\\d+)/read', requireAdmin, wrap(contact.markRead));
router.delete('/contact/:id(\\d+)', requireAdmin, wrap(contact.remove));

router.put('/settings', requireAdmin, wrap(settings.update));

module.exports = router;
