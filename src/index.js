require('./env');
const express = require('express');
const { seedProducts } = require('./seed');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/example', (_req, res) => {
  res.json({ method: 'GET', message: 'Ejemplo GET' });
});

app.post('/api/example', (req, res) => {
  res.status(201).json({ method: 'POST', payload: req.body || {} });
});

app.put('/api/example/:id', (req, res) => {
  res.json({ method: 'PUT', id: req.params.id, payload: req.body || {} });
});

app.delete('/api/example/:id', (req, res) => {
  res.json({ method: 'DELETE', id: req.params.id, message: 'Recurso eliminado' });
});

const productsRouter = require('./routes/products');
app.use('/api/products', productsRouter);

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  const status = err.status || 500;
  res.status(status).json({ error: err.message || 'Internal Server Error' });
});

seedProducts()
  .catch((err) => {
    console.error('Error al ejecutar seed de productos:', err);
  })
  .finally(() => {
    app.listen(PORT, () => {
      console.log(`API escuchando en puerto ${PORT}`);
    });
  });
