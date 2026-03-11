const express = require('express');
const router = express.Router();
const productsRepo = require('../repositories/products');

// GET /api/products?limit=&offset=
router.get('/', async (req, res, next) => {
  try {
    const limit = Math.max(1, Math.min(1000, parseInt(req.query.limit, 10) || 100));
    const offset = Math.max(0, parseInt(req.query.offset, 10) || 0);
    const items = await productsRepo.listProducts({ limit, offset });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:id
router.get('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    const p = await productsRepo.getProductById(id);
    if (!p) return res.status(404).json({ error: 'Product not found' });
    res.json(p);
  } catch (err) {
    next(err);
  }
});

// POST /api/products
router.post('/', async (req, res, next) => {
  try {
    const { name, sku, description, price, stock, active } = req.body || {};
    if (!name || !sku) return res.status(400).json({ error: 'name and sku are required' });
    const priceNum = Number(price);
    const stockNum = stock === undefined ? 0 : parseInt(stock, 10);
    if (Number.isNaN(priceNum) || priceNum < 0) return res.status(400).json({ error: 'price must be a non-negative number' });
    if (Number.isNaN(stockNum) || stockNum < 0) return res.status(400).json({ error: 'stock must be a non-negative integer' });

    const existing = await productsRepo.getProductBySku(sku);
    if (existing) return res.status(409).json({ error: 'SKU already exists' });

    const created = await productsRepo.createProduct({
      name,
      sku,
      description: description || null,
      price: priceNum,
      stock: stockNum,
      active: active === undefined ? true : !!active,
    });
    res.status(201).json(created);
  } catch (err) {
    if (err && err.code === '23505') return res.status(409).json({ error: 'Conflict' });
    next(err);
  }
});

// PUT /api/products/:id
router.put('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid id' });

    const allowed = ['name', 'sku', 'description', 'price', 'stock', 'active'];
    const fields = {};
    for (const key of allowed) {
      if (Object.prototype.hasOwnProperty.call(req.body || {}, key)) {
        fields[key] = req.body[key];
      }
    }

    if (fields.price !== undefined) {
      const p = Number(fields.price);
      if (Number.isNaN(p) || p < 0) return res.status(400).json({ error: 'price must be a non-negative number' });
      fields.price = p;
    }
    if (fields.stock !== undefined) {
      const s = parseInt(fields.stock, 10);
      if (Number.isNaN(s) || s < 0) return res.status(400).json({ error: 'stock must be a non-negative integer' });
      fields.stock = s;
    }

    if (fields.sku) {
      const existing = await productsRepo.getProductBySku(fields.sku);
      if (existing && existing.id !== id) return res.status(409).json({ error: 'SKU already exists' });
    }

    const updated = await productsRepo.updateProduct(id, fields);
    if (!updated) return res.status(404).json({ error: 'Product not found' });
    res.json(updated);
  } catch (err) {
    if (err && err.code === '23505') return res.status(409).json({ error: 'Conflict' });
    next(err);
  }
});

// DELETE /api/products/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    const deleted = await productsRepo.deleteProduct(id);
    if (!deleted) return res.status(404).json({ error: 'Product not found' });
    res.json(deleted);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
