const { getProductBySku, createProduct } = require('./repositories/products');

const SEED_PRODUCTS = [
  { name: 'Laptop Pro 15', sku: 'SEED-LAP-001', description: 'Laptop de alta performance 15 pulgadas', price: 1299.99, stock: 10, active: true },
  { name: 'Teclado Mecánico RGB', sku: 'SEED-TEC-001', description: 'Teclado mecánico con iluminación RGB', price: 89.99, stock: 50, active: true },
  { name: 'Mouse Inalámbrico', sku: 'SEED-MOU-001', description: 'Mouse inalámbrico ergonómico', price: 39.99, stock: 75, active: true },
  { name: 'Monitor 27" 4K', sku: 'SEED-MON-001', description: 'Monitor 4K UHD de 27 pulgadas', price: 499.99, stock: 20, active: true },
  { name: 'Auriculares Bluetooth', sku: 'SEED-AUR-001', description: 'Auriculares inalámbricos con cancelación de ruido', price: 149.99, stock: 30, active: true },
];

async function seedProduct(product) {
  const existing = await getProductBySku(product.sku);
  if (!existing) {
    await createProduct(product);
    console.log(`Seed: producto "${product.name}" (${product.sku}) agregado.`);
  }
}

async function seedProducts() {
  await Promise.all(SEED_PRODUCTS.map(seedProduct));
}

module.exports = { seedProducts };
