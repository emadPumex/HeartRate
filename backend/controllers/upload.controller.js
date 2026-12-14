const { uploadImageToS3 } = require("../services/s3.service");

async function uploadImage(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: "No image file provided. Send multipart/form-data with field name 'image'.",
      });
    }

    const { key } = await uploadImageToS3(req.file);

    return res.status(201).json({
      message: "Image uploaded successfully",
      key,
    });
  } catch (error) {
    console.error("Failed to upload image to S3:", error.message || error);

    const statusCode = error.statusCode || 500;
    const message =
      statusCode < 500 ||
      error.message === "AWS_REGION is not configured" ||
      error.message === "S3_BUCKET_NAME is not configured"
        ? error.message
        : "Failed to upload image";

    return res.status(statusCode).json({ error: message });
  }
}

module.exports = { uploadImage };
