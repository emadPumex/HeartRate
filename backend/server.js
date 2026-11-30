const express = require("express");
const cors = require("cors");
const webpush = require("web-push");
require("dotenv").config();
const mongoose = require("mongoose");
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

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Backend running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error);
  });

const heartRateSchema = new mongoose.Schema({
  heartRate: {
    type: Number,
    required: true,
  },

  timestamp: {
    type: Date,
    default: Date.now,
  },
});

const HeartRate = mongoose.model("HeartRate", heartRateSchema);

// Store subscription temporarily
let subscription = null;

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

    console.log("Received heart rate:", heartRate);

    // -------------------------
    // Save to MongoDB
    // -------------------------

    const record = await HeartRate.create({
      heartRate: heartRate,
    });

    console.log("Heart rate saved to MongoDB");

    // -------------------------
    // Check threshold
    // -------------------------

    if (heartRate >= HIGH_BPM_THRESHOLD) {
      await sendHighHeartRateAlert(heartRate);
    }

    res.status(201).json({
      ok: true,
      message: "Heart rate saved successfully",
      data: {
        id: record._id,
        heartRate: record.heartRate,
        timestamp: record.timestamp,
      },
    });
  } catch (error) {
    console.error("Error processing heart rate:", error);

    res.status(500).json({
      error: "Failed to process heart rate",
    });
  }
});


