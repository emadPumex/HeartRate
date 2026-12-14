const crypto = require("crypto");
const path = require("path");
const { PutObjectCommand } = require("@aws-sdk/client-s3");
const s3 = require("../config/s3");

function sanitizeFilename(originalName) {
  const ext = path.extname(originalName).toLowerCase();
  const base = path
    .basename(originalName, path.extname(originalName))
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 64);

  return `${base || "image"}${ext}`;
}

async function uploadImageToS3(file) {
  const region = process.env.AWS_REGION?.trim();
  const bucket = process.env.S3_BUCKET_NAME?.trim();

  if (!region) {
    const error = new Error("AWS_REGION is not configured");
    error.statusCode = 500;
    throw error;
  }

  if (!bucket) {
    const error = new Error("S3_BUCKET_NAME is not configured");
    error.statusCode = 500;
    throw error;
  }

  const safeName = sanitizeFilename(file.originalname || "image");
  const key = `images/${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${safeName}`;

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: file.buffer,
    ContentType: file.mimetype,
  });

  await s3.send(command);

  return { key };
}

module.exports = { uploadImageToS3 };
