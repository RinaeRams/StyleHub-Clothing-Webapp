require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || `postgresql://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

pool.on('connect', () => {
  console.log('Connected to PostgreSQL database');
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

// Initialize database tables
const initializeDatabase = async () => {
  const client = await pool.connect();
  try {
    // Create users table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        first_name VARCHAR(100),
        last_name VARCHAR(100),
        phone VARCHAR(20),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create categories table
    await client.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        slug VARCHAR(100) UNIQUE NOT NULL,
        image VARCHAR(255)
      )
    `);

    // Create products table
    await client.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        description TEXT,
        price DECIMAL(10, 2) NOT NULL,
        original_price DECIMAL(10, 2),
        image VARCHAR(255),
        images TEXT[],
        category_id INTEGER REFERENCES categories(id),
        stock INTEGER DEFAULT 0,
        featured BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create orders table
    await client.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        status VARCHAR(50) DEFAULT 'pending',
        total_amount DECIMAL(10, 2) NOT NULL,
        shipping_name VARCHAR(100),
        shipping_address TEXT,
        shipping_city VARCHAR(100),
        shipping_postal_code VARCHAR(20),
        shipping_country VARCHAR(100),
        shipping_phone VARCHAR(20),
        payment_method VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create order_items table
    await client.query(`
      CREATE TABLE IF NOT EXISTS order_items (
        id SERIAL PRIMARY KEY,
        order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
        product_id INTEGER REFERENCES products(id),
        quantity INTEGER NOT NULL,
        price DECIMAL(10, 2) NOT NULL
      )
    `);

    // Create promotions table
    await client.query(`
      CREATE TABLE IF NOT EXISTS promotions (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        discount_percentage DECIMAL(5, 2),
        code VARCHAR(50) UNIQUE,
        start_date DATE,
        end_date DATE,
        active BOOLEAN DEFAULT true
      )
    `);

    // Seed initial data if tables are empty
    const categoryCount = await client.query('SELECT COUNT(*) FROM categories');
    if (parseInt(categoryCount.rows[0].count) === 0) {
      // Insert categories
      await client.query(`
        INSERT INTO categories (name, slug, image) VALUES
        ('Men', 'men', 'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=400'),
        ('Women', 'women', 'https://images.unsplash.com/photo-1485462537746-965f33f7f6a7?w=400'),
        ('Kids', 'kids', 'https://images.unsplash.com/photo-1519235106634-3b9a1f0e9b90?w=400'),
        ('Accessories', 'accessories', 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?w=400'),
        ('Shoes', 'shoes', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400')
      `);

      // Insert products
      await client.query(`
        INSERT INTO products (name, slug, description, price, original_price, image, category_id, stock, featured) VALUES
        ('Classic White Shirt', 'classic-white-shirt', 'A timeless white shirt perfect for any occasion. Made from 100% cotton for ultimate comfort.', 49.99, 79.99, 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400', 1, 50, true),
        ('Denim Jacket', 'denim-jacket', 'Classic denim jacket with a modern fit. Perfect for layering.', 89.99, 129.99, 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=400', 1, 30, true),
        ('Summer Dress', 'summer-dress', 'Light and airy summer dress perfect for warm days. Floral pattern.', 59.99, 89.99, 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=400', 2, 40, true),
        ('Leather Handbag', 'leather-handbag', 'Genuine leather handbag with multiple compartments. Elegant design.', 129.99, 179.99, 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400', 4, 25, true),
        ('Running Shoes', 'running-shoes', 'Lightweight running shoes with superior cushioning. Perfect for athletes.', 119.99, 159.99, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400', 5, 35, true),
        ('Casual Hoodie', 'casual-hoodie', 'Comfortable cotton hoodie with front pocket. Perfect for casual wear.', 39.99, 59.99, 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400', 1, 60, false),
        ('Elegant Blouse', 'elegant-blouse', 'Silk blouse with elegant design. Perfect for office wear.', 69.99, 99.99, 'https://images.unsplash.com/photo-1598554747436-c9293d6a588f?w=400', 2, 45, false),
        ('Kids T-Shirt Set', 'kids-t-shirt-set', 'Set of 3 colorful t-shirts for kids. Soft cotton material.', 24.99, 34.99, 'https://images.unsplash.com/photo-1519235106634-3b9a1f0e9b90?w=400', 3, 80, false),
        ('Wool Scarf', 'wool-scarf', 'Warm wool scarf for winter. Multiple colors available.', 29.99, 44.99, 'https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?w=400', 4, 55, false),
        ('Formal Pants', 'formal-pants', 'Tailored formal pants with perfect fit. Professional look.', 59.99, 79.99, 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=400', 1, 40, false),
        ('Evening Gown', 'evening-gown', 'Stunning evening gown with elegant silhouette. Perfect for special occasions.', 199.99, 299.99, 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=400', 2, 15, true),
        ('Sports Cap', 'sports-cap', 'Adjustable sports cap for outdoor activities.', 19.99, 29.99, 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=400', 4, 100, false)
      `);

      // Insert promotions
      await client.query(`
        INSERT INTO promotions (title, description, discount_percentage, code, start_date, end_date, active) VALUES
        ('Summer Sale', 'Get amazing discounts on summer collection', 25.00, 'SUMMER25', '2026-01-01', '2026-03-31', true),
        ('New User Discount', 'Welcome offer for new customers', 15.00, 'WELCOME15', '2026-01-01', '2026-12-31', true),
        ('Free Shipping', 'Free shipping on orders over $100', 0.00, 'FREESHIP', '2026-01-01', '2026-12-31', true)
      `);
    }

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
  } finally {
    client.release();
  }
};

module.exports = {
  pool,
  initializeDatabase,
  query: (text, params) => pool.query(text, params)
};
