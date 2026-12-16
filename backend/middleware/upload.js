const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const prefix = req.baseUrl && req.baseUrl.includes('yarn') ? 'yarn-inspection-' : 'fabric-defect-';
    cb(null, prefix + uniqueSuffix + ext);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedExt = /^\.(jpg|jpeg|png|webp)$/i;
  const allowedMime = /^image\/(jpeg|jpg|png|webp)$/i;

  const extOk = allowedExt.test(path.extname(file.originalname));
  const mimeOk = allowedMime.test(file.mimetype);

  if (extOk && mimeOk) {
    return cb(null, true);
  }

  const err = new Error('Invalid file format. Only JPG, JPEG, PNG, and WEBP images are allowed.');
  err.status = 400;
  return cb(err);
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max per image
  fileFilter: fileFilter,
});

module.exports = upload;
