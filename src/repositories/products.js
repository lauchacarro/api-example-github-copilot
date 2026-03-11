const db = require('../db');

async function listProducts({ limit = 100, offset = 0 } = {}) {
  const res = await db.query(
    'SELECT id, name, sku, description, price, stock, active, created_at, updated_at FROM products ORDER BY id LIMIT $1 OFFSET $2',
    [limit, offset]
  );
  return res.rows;
}

async function getProductById(id) {
  const res = await db.query('SELECT * FROM products WHERE id = $1', [id]);
  return res.rows[0] || null;
}

async function getProductBySku(sku) {
  const res = await db.query('SELECT * FROM products WHERE sku = $1', [sku]);
  return res.rows[0] || null;
}

async function createProduct({ name, sku, description = null, price, stock = 0, active = true }) {
  const res = await db.query(
    `INSERT INTO products (name, sku, description, price, stock, active) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [name, sku, description, price, stock, active]
  );
  return res.rows[0];
}

async function updateProduct(id, fields = {}) {
  const allowed = ['name', 'sku', 'description', 'price', 'stock', 'active'];
  const set = [];
  const values = [];
  let idx = 1;
  for (const key of allowed) {
    if (Object.prototype.hasOwnProperty.call(fields, key)) {
      set.push(`${key} = $${idx}`);
      values.push(fields[key]);
      idx++;
    }
  }
  if (set.length === 0) return getProductById(id);
  values.push(id);
  const query = `UPDATE products SET ${set.join(', ')} WHERE id = $${idx} RETURNING *`;
  const res = await db.query(query, values);
  return res.rows[0] || null;
}

async function deleteProduct(id) {
  const res = await db.query('DELETE FROM products WHERE id = $1 RETURNING *', [id]);
  return res.rows[0] || null;
}

module.exports = {
  listProducts,
  getProductById,
  getProductBySku,
  createProduct,
  updateProduct,
  deleteProduct,
};
