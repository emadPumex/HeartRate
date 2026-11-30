const express = require("express");
const cors = require("cors");

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json());

// Single dummy API endpoint
app.get("/api/stats", (_req, res) => {
  res.json({
    service: "backend-2",
    averageBpm: 76,
    restingBpm: 68,
    peakBpm: 142,
    status: "Healthy",
    updatedAt: new Date().toISOString(),
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`backend-2 running on http://0.0.0.0:${PORT}`);
});
