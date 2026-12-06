const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const multer = require('multer');
const { detectImageMimeFromBuffer } = require('../utils/file_signature');
const { AppError } = require('./error_handler');

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_FOLDERS = new Set(['units', 'documentations', 'brands']);
const UPLOADS_ROOT = path.resolve(__dirname, '../../uploads');

const uploadMemory = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
});

async function saveValidatedImage(file, folder) {
  if (!file || !file.buffer) {
    throw new AppError(422, 'File gambar wajib diunggah');
  }

  const targetFolder = ALLOWED_FOLDERS.has(folder) ? folder : null;
  if (!targetFolder) {
    throw new AppError(422, 'Folder tujuan upload tidak valid (units, documentations, brands)');
  }

  const detected = detectImageMimeFromBuffer(file.buffer);
  if (!detected) {
    throw new AppError(
      422,
      'Format file tidak valid. Hanya gambar JPEG, PNG, atau WebP asli yang diperbolehkan'
    );
  }

  const targetDir = path.join(UPLOADS_ROOT, targetFolder);
  await fs.mkdir(targetDir, { recursive: true });

  const filename = `${crypto.randomUUID()}${detected.ext}`;
  const fullPath = path.join(targetDir, filename);
  await fs.writeFile(fullPath, file.buffer);

  return {
    url: `/uploads/${targetFolder}/${filename}`,
    mime: detected.mime,
    size: file.size,
  };
}

module.exports = {
  uploadMemory,
  saveValidatedImage,
  UPLOADS_ROOT,
};
