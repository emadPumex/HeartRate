const multer = require("multer");

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const MAX_IMAGE_SIZE_MB = 5;
const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_IMAGE_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
      const error = new Error(
        "Invalid image type. Allowed types: image/jpeg, image/png, image/webp",
      );
      error.statusCode = 400;
      return cb(error);
    }

    return cb(null, true);
  },
});

function uploadSingleImage(req, res, next) {
  upload.single("image")(req, res, (err) => {
    if (!err) return next();

    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          error: `Image exceeds the maximum allowed size of ${MAX_IMAGE_SIZE_MB}MB`,
        });
      }

      return res.status(400).json({
        error: err.message || "Invalid file upload request",
      });
    }

    return res.status(err.statusCode || 400).json({
      error: err.message || "Invalid image upload",
    });
  });
}

module.exports = {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_SIZE_MB,
  uploadSingleImage,
};
