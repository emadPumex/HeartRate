const pg = require("pg");

const { Pool } = pg;

const pool = new Pool({
  host: process.env.DB_HOST,      
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  ssl: {
    rejectUnauthorized: false,
  },
});

pool.on("connect", () => {
  console.log("Connected to PostgreSQL");
});

pool.on("error", (err) => {
  console.error("Unexpected PostgreSQL pool error:", err);
});

const initializeDatabase = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS heart_rates (
        id SERIAL PRIMARY KEY,
        heart_rate NUMERIC NOT NULL,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log("heart_rates table is ready");
  } catch (error) {
    console.error("Failed to create heart_rates table:", error);
    throw error;
  }
};

module.exports = { pool, initializeDatabase };