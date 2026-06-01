import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pkg from "pg";
import { v4 as uuid } from "uuid";

dotenv.config();

const { Pool } = pkg;

const app = express();

app.use(cors());
app.use(express.json());

console.log("================================");
console.log("Starting Contact Management API");
console.log("================================");
console.log("DB_HOST:", process.env.DB_HOST);
console.log("DB_PORT:", process.env.DB_PORT);
console.log("DB_NAME:", process.env.DB_NAME);
console.log("DB_USER:", process.env.DB_USER);

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  ssl: {
    rejectUnauthorized: false
  },
  connectionTimeoutMillis: 10000
});

async function initializeDatabase() {
  try {
    const client = await pool.connect();

    console.log("✅ PostgreSQL Connected Successfully");

    await client.query(`
      CREATE TABLE IF NOT EXISTS contacts (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        phone VARCHAR(50),
        email VARCHAR(255)
      )
    `);

    console.log("✅ Contacts table ready");

    client.release();
  } catch (err) {
    console.error("❌ Database Initialization Failed");
    console.error("MESSAGE:", err.message);
    console.error("CODE:", err.code);
    console.error(err);
  }
}

await initializeDatabase();

app.get("/", (req, res) => {
  res.status(200).json({
    service: "Contact Management API",
    status: "running"
  });
});

app.get("/health", (req, res) => {
  res.status(200).send("ok");
});

const router = express.Router();

/* GET ALL CONTACTS */
router.get("/contacts", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM contacts ORDER BY name ASC"
    );

    res.status(200).json(result.rows);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: err.message
    });
  }
});

/* GET SINGLE CONTACT */
router.get("/contacts/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM contacts WHERE id = $1",
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Contact not found"
      });
    }

    res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: err.message
    });
  }
});

/* CREATE CONTACT */
router.post("/contacts", async (req, res) => {
  try {
    const { name, phone, email } = req.body;

    if (!name) {
      return res.status(400).json({
        message: "Name is required"
      });
    }

    const id = uuid();

    await pool.query(
      `
      INSERT INTO contacts
      (id, name, phone, email)
      VALUES ($1, $2, $3, $4)
      `,
      [id, name, phone, email]
    );

    res.status(201).json({
      id,
      name,
      phone,
      email
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: err.message
    });
  }
});

/* UPDATE CONTACT */
router.put("/contacts/:id", async (req, res) => {
  try {
    const { name, phone, email } = req.body;

    await pool.query(
      `
      UPDATE contacts
      SET
        name = $1,
        phone = $2,
        email = $3
      WHERE id = $4
      `,
      [name, phone, email, req.params.id]
    );

    res.status(200).json({
      message: "Contact updated",
      id: req.params.id
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: err.message
    });
  }
});

/* DELETE CONTACT */
router.delete("/contacts/:id", async (req, res) => {
  try {
    await pool.query(
      "DELETE FROM contacts WHERE id = $1",
      [req.params.id]
    );

    res.status(200).json({
      message: "Contact deleted"
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: err.message
    });
  }
});

app.use("/api", router);

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
