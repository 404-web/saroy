import multer from 'multer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { nanoid } from 'nanoid';
import { HttpError } from '../utils/httpError.js';

export const UPLOAD_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../uploads');

const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  filename: (_req, file, cb) => cb(null, `${nanoid(16)}${path.extname(file.originalname).toLowerCase().slice(0, 6)}`),
});

const fileFilter = (allowed, msg) => (_req, file, cb) =>
  allowed.includes(file.mimetype) ? cb(null, true) : cb(new HttpError(400, msg, 'VALIDATION'));

export const uploadCv = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: fileFilter(['application/pdf'], 'Faqat PDF fayl qabul qilinadi'),
}).single('cv');

export const uploadDishPhoto = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: fileFilter(['image/jpeg', 'image/png', 'image/webp'], 'Faqat JPG, PNG yoki WEBP rasm'),
}).single('photo');
