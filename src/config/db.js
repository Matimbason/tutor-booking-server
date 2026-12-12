import mysql from "mysql2/promise";

const ssl =
  process.env.DB_SSL === "true"
    ? {
        minVersion: "TLSv1.2",
        servername: process.env.DB_HOST,
        rejectUnauthorized: false
      }
    : undefined;

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl,
  connectTimeout: 30000,
  waitForConnections: true,
  connectionLimit: 10
});

export default pool;