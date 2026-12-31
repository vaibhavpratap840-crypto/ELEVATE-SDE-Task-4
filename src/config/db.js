const sqlite3 = require("sqlite3").verbose();
const bcrypt = require("bcryptjs");
const path = require("path");

const dbPath = process.env.DB_PATH || path.join(__dirname, "../../credvault.db");

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Failed to connect to SQLite database:", err.message);
  } else {
    console.log(`Connected to SQLite database at ${dbPath}`);
  }
});

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

async function initDatabase() {
  await run("PRAGMA foreign_keys = ON;");

  await run(`
    CREATE TABLE IF NOT EXISTS Applications (
      applicationId TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      gender TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
      rejectionReason TEXT,
      submittedAt TEXT NOT NULL
    );
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS Certificates (
      certificateId TEXT PRIMARY KEY,
      applicationId TEXT NOT NULL UNIQUE,
      issuedOn TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Valid' CHECK (status IN ('Valid', 'Revoked')),
      FOREIGN KEY (applicationId) REFERENCES Applications(applicationId)
    );
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS Admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL
    );
  `);

  const existingAdmin = await get("SELECT id FROM Admins WHERE username = ?", ["admin"]);
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash("admin", 10);
    await run("INSERT INTO Admins (username, password) VALUES (?, ?)", [
      "admin",
      hashedPassword,
    ]);
    console.log("Default admin seeded (username: admin, password: admin)");
  }
}

module.exports = { db, run, get, all, initDatabase };
