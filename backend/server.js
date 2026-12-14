const express = require("express");
const cors = require("cors");
const webpush = require("web-push");
require("dotenv").config();
// const { pool, initializeDatabase } = require("./config/db");
const { uploadSingleImage } = require("./middleware/upload.middleware");
const { uploadImage } = require("./controllers/upload.controller");
const app = express();

const HIGH_BPM_THRESHOLD = 120;
const PORT = 4000;

app.use(cors());
app.use(express.json());

webpush.setVapidDetails(
  "mailto:mohammed.emad@pumexinfotech.com",
  process.env.VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY,
);

async function startServer() {
  try {
    // await pool.query("SELECT 1");
    // console.log("Connected to PostgreSQL RDS");
    // await initializeDatabase();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Backend running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
}

startServer();




// Store subscription temporarily
let subscription = null;

let age = 25;

age = "hello";

// Receive browser push subscription
app.post("/api/subscribe", (req, res) => {
  subscription = req.body;

  console.log("Push subscription received");

  res.json({
    message: "Subscribed successfully",
  });
});



app.delete("/api/subscribe", (req, res) => {
  subscription = null;
  console.log("Push subscription removed");
  res.json({ message: "Unsubscribed successfully" });
});

// Simulate heart-rate data

const sendHighHeartRateAlert = async () => {
  const heartRate = 150;

  console.log("Generated heart rate:", heartRate);

  if (!subscription) {
    console.log("No push subscription available");
    return;
  }

  const payload = JSON.stringify({
    title: "⚠️ High Heart Rate",
    message: `Heart rate is ${heartRate} BPM`,
  });

  try {
    await webpush.sendNotification(subscription, payload);
    console.log("Push notification sent");
  } catch (error) {
    console.error("Push error:", error);
  }
};




app.post("/api/heart-rate", async (req, res) => {
  try {
    const { heartRate } = req.body;

    console.log("Received heart rate:", heartRate);

    // Validate heart rate
    if (
      typeof heartRate !== "number" ||
      !Number.isFinite(heartRate)
    ) {
      return res.status(400).json({
        error: "heartRate must be a number",
      });
    }

    // -------------------------
    // Save to PostgreSQL RDS (disabled)
    // -------------------------

    // const result = await pool.query(
    //   `INSERT INTO heart_rates (heart_rate)
    //    VALUES ($1)
    //    RETURNING id, heart_rate, timestamp`,
    //   [heartRate],
    // );
    //
    // const record = result.rows[0];
    //
    // console.log("Heart rate saved to PostgreSQL");

    // -------------------------
    // Check threshold
    // -------------------------

    if (heartRate >= HIGH_BPM_THRESHOLD) {
      await sendHighHeartRateAlert(heartRate);
    }

    res.status(201).json({
      ok: true,
      message: "Heart rate processed successfully",
      data: {
        // id: record.id,
        // heartRate: Number(record.heart_rate),
        // timestamp: record.timestamp,
        heartRate,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("Error processing heart rate:", error);

    res.status(500).json({
      error: "Failed to process heart rate",
    });
  }
});

app.post("/api/images/upload", uploadSingleImage, uploadImage);

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
  });
});
