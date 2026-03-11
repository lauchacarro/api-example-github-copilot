// src/db.js - Postgres pool helper
const { Pool } = require('pg');

// Prefer DATABASE_URL, otherwise compose from individual env vars
const connectionString = process.env.DATABASE_URL ||
  (process.env.DB_HOST ? `postgresql://${process.env.DB_USER || 'app'}:${process.env.DB_PASSWORD || 'changeme'}@${process.env.DB_HOST}:${process.env.DB_PORT || 5432}/${process.env.DB_NAME || 'app'}` : undefined);

const pool = connectionString ? new Pool({ connectionString }) : new Pool();

pool.on('error', (err) => {
  console.error('Unexpected error on idle PostgreSQL client', err);
});

async function query(text, params) {
  return pool.query(text, params);
}

module.exports = { pool, query };
