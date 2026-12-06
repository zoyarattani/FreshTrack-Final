const fs = require('node:fs');
const path = require('node:path');

const usingPostgres = Boolean(process.env.DATABASE_URL);
let sqlite;
let pool;

const columns = 'id, name, category, quantity, expires_on, status, created_at';

async function init() {
  if (usingPostgres) {
    const { Pool } = require('pg');
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5
    });
    await pool.query(`
      CREATE TABLE IF NOT EXISTS groceries (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        quantity INTEGER NOT NULL CHECK (quantity > 0),
        expires_on DATE NOT NULL,
        status TEXT NOT NULL DEFAULT 'active',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
  } else {
    // Node 22+ provides SQLite locally without needing to install a native add-on.
    const { DatabaseSync } = require('node:sqlite');
    const dbPath = process.env.FRESHTRACK_DB_PATH || path.join(__dirname, 'data', 'freshtrack.sqlite');
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    sqlite = new DatabaseSync(dbPath);
    sqlite.exec(`
      CREATE TABLE IF NOT EXISTS groceries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        quantity INTEGER NOT NULL CHECK (quantity > 0),
        expires_on TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'active',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
  }
}

async function list() {
  if (usingPostgres) {
    const result = await pool.query(`SELECT ${columns} FROM groceries ORDER BY expires_on ASC, id DESC`);
    return result.rows.map(r => ({ ...r, expires_on: r.expires_on instanceof Date ? r.expires_on.toISOString().slice(0, 10) : r.expires_on }));
  }
  return sqlite.prepare(`SELECT ${columns} FROM groceries ORDER BY expires_on ASC, id DESC`).all();
}

async function create(item) {
  if (usingPostgres) {
    const result = await pool.query(
      `INSERT INTO groceries (name,category,quantity,expires_on) VALUES ($1,$2,$3,$4) RETURNING ${columns}`,
      [item.name,item.category,item.quantity,item.expires_on]
    );
    return result.rows[0];
  }
  return sqlite.prepare(`INSERT INTO groceries (name,category,quantity,expires_on) VALUES (?,?,?,?) RETURNING ${columns}`)
    .get(item.name,item.category,item.quantity,item.expires_on);
}

async function setStatus(id, status) {
  if (usingPostgres) {
    const result = await pool.query(`UPDATE groceries SET status=$1 WHERE id=$2 RETURNING ${columns}`, [status,id]);
    return result.rows[0] || null;
  }
  return sqlite.prepare(`UPDATE groceries SET status=? WHERE id=? RETURNING ${columns}`).get(status,id) || null;
}

async function remove(id) {
  if (usingPostgres) {
    const result = await pool.query('DELETE FROM groceries WHERE id=$1 RETURNING id', [id]);
    return result.rowCount > 0;
  }
  return Boolean(sqlite.prepare('DELETE FROM groceries WHERE id=? RETURNING id').get(id));
}

module.exports = { init, list, create, setStatus, remove, usingPostgres };
