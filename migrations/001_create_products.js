exports.up = (pgm) => {
  pgm.createTable('products', {
    id: { type: 'serial', primaryKey: true },
    name: { type: 'text', notNull: true },
    sku: { type: 'text', notNull: true },
    description: { type: 'text' },
    price: { type: 'numeric(10,2)', notNull: true },
    stock: { type: 'integer', notNull: true, default: 0 },
    active: { type: 'boolean', notNull: true, default: true },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('current_timestamp') },
    updated_at: { type: 'timestamptz', notNull: true, default: pgm.func('current_timestamp') }
  });

  // Ensure sku is unique (index)
  pgm.createIndex('products', 'sku', { unique: true });

  // Trigger to update updated_at timestamp on row updates
  pgm.sql(`CREATE OR REPLACE FUNCTION update_updated_at_column()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = now();
      RETURN NEW;
    END;
    $$ language 'plpgsql';`);

  pgm.sql(`CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();`);
};

exports.down = (pgm) => {
  pgm.sql('DROP TRIGGER IF EXISTS update_products_updated_at ON products;');
  pgm.sql('DROP FUNCTION IF EXISTS update_updated_at_column();');
  pgm.dropTable('products');
};
