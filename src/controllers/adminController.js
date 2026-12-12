import bcrypt from "bcrypt";
import pool from "../config/db.js";

export const createTutor = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { name, email, password, bio, rate, subjectIds } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({ message: "Enter the tutor's name" });
    }
    if (!email || !email.includes("@")) {
      return res.status(400).json({ message: "Enter a valid email" });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ message: "Temporary password must be at least 6 characters" });
    }
    if (rate === undefined || isNaN(Number(rate)) || Number(rate) < 0) {
      return res.status(400).json({ message: "Enter a valid hourly rate" });
    }
    if (!Array.isArray(subjectIds) || subjectIds.length === 0) {
      return res.status(400).json({ message: "Pick at least one subject" });
    }

    const hash = await bcrypt.hash(password, 10);

    await conn.beginTransaction();

    const [u] = await conn.query(
      "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'tutor')",
      [name.trim(), email.toLowerCase(), hash]
    );
    const [p] = await conn.query(
      "INSERT INTO tutor_profiles (user_id, bio, hourly_rate) VALUES (?, ?, ?)",
      [u.insertId, bio || "", Number(rate)]
    );
    for (const subjectId of subjectIds) {
      await conn.query(
        "INSERT INTO tutor_subjects (tutor_id, subject_id) VALUES (?, ?)",
        [p.insertId, subjectId]
      );
    }

    await conn.commit();
    res.status(201).json({ userId: u.insertId, tutorId: p.insertId, name: name.trim(), email: email.toLowerCase() });
  } catch (err) {
    await conn.rollback();
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "Email already registered" });
    }
    console.error(err);
    res.status(500).json({ message: "Server error" });
  } finally {
    conn.release();
  }
};

export const listTutorAccounts = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.name, u.email, tp.hourly_rate AS rate
       FROM users u
       JOIN tutor_profiles tp ON tp.user_id = u.id
       WHERE u.role = 'tutor'
       ORDER BY u.name`
    );
    res.json(rows.map((r) => ({ ...r, rate: Number(r.rate) })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const resetTutorPassword = async (req, res) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }
    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      "UPDATE users SET password_hash = ? WHERE id = ? AND role = 'tutor'",
      [hash, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Tutor not found" });
    }
    res.json({ message: "Password updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteTutor = async (req, res) => {
  try {
    const [result] = await pool.query(
      "DELETE FROM users WHERE id = ? AND role = 'tutor'",
      [req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Tutor not found" });
    }
    res.json({ message: "Tutor removed" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
