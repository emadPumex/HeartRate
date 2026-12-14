const { S3Client } = require("@aws-sdk/client-s3");

// Uses the EC2 instance IAM role automatically via the AWS SDK v3 default credential chain.
// Do NOT configure AWS_ACCESS_KEY_ID or AWS_SECRET_ACCESS_KEY here.
const s3 = new S3Client({
  region: process.env.AWS_REGION,
});

module.exports = s3;
