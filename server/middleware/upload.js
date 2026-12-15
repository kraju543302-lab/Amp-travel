const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const { UPLOAD_ROOT } = require('../utils/helpers');

const dir = path.join(UPLOAD_ROOT, 'vehicles');
fs.mkdirSync(dir, { recursive: true });

// File extension comes from the verified MIME type, never from the client-supplied filename.
const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, dir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${EXT[file.mimetype]}`),
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 6 },
  fileFilter: (req, file, cb) => {
    if (EXT[file.mimetype]) return cb(null, true);
    const err = new Error('Only JPG, PNG or WEBP images are allowed.');
    err.status = 400;
    cb(err);
  },
});

// The MIME type is sent by the client and can be faked, so also check the file's real signature.
function hasImageSignature(filePath) {
  const fd = fs.openSync(filePath, 'r');
  try {
    const buf = Buffer.alloc(12);
    fs.readSync(fd, buf, 0, 12, 0);
    const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    const isPng = buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    const isWebp = buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP';
    return isJpeg || isPng || isWebp;
  } finally {
    fs.closeSync(fd);
  }
}

function uploadVehicleImages(req, res, next) {
  upload.array('images', 6)(req, res, (err) => {
    if (err) return next(err);
    const files = req.files || [];
    const bad = files.find((f) => !hasImageSignature(f.path));
    if (bad) {
      files.forEach((f) => fs.unlink(f.path, () => {}));
      const e = new Error('One of the files is not a valid image.');
      e.status = 400;
      e.errors = { images: 'One of the files is not a valid image.' };
      return next(e);
    }
    next();
  });
}

module.exports = { uploadVehicleImages };
