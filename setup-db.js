import "dotenv/config";
import fs from "fs";
import mysql from "mysql2/promise";

const dbName = process.env.DB_NAME;

if (!/^[A-Za-z0-9_]+$/.test(dbName || "")) {
  console.error("DB_NAME must contain only letters, numbers and underscores");
  process.exit(1);
}

const sql = fs
  .readFileSync("schema.sql", "utf8")
  .split("\n")
  .filter((line) => !/^\s*(CREATE DATABASE|USE)\b/i.test(line))
  .join("\n");

const ssl =
  process.env.DB_SSL === "true"
    ? {
        minVersion: "TLSv1.2",
        servername: process.env.DB_HOST,
        rejectUnauthorized: false
      }
    : undefined;

const run = async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    ssl,
    connectTimeout: 30000,
    multipleStatements: true
  });
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
  await conn.query(`USE \`${dbName}\``);
  await conn.query(sql);
  console.log(`Schema created in ${dbName}`);
  await conn.end();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});