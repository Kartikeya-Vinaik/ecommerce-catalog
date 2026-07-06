/**
 * Populates the database with demo categories + products so the
 * search/filter/pagination features have something real to work
 * against immediately. Run with: npm run seed
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Category = require('../models/Category');
const Product = require('../models/Product');
const { slugify } = require('../utils/slugify');

const categoryDefs = [
  { name: 'Electronics' },
  { name: 'Laptops', parentName: 'Electronics' },
  { name: 'Smartphones', parentName: 'Electronics' },
  { name: 'Fashion' },
  { name: "Men's Clothing", parentName: 'Fashion' },
  { name: 'Home & Kitchen' },
];

const productDefs = [
  { name: 'AeroBook Pro 14', category: 'Laptops', brand: 'AeroTech', price: 1299, discountPrice: 1099, stock: 12, rating: 4.5, tags: ['laptop', 'ultrabook'], description: 'A lightweight 14-inch laptop with all-day battery life and a bright display, built for people who work from everywhere.' },
  { name: 'AeroBook Air 13', category: 'Laptops', brand: 'AeroTech', price: 999, stock: 20, rating: 4.2, tags: ['laptop', 'budget'], description: 'An affordable, fanless ultrabook for everyday browsing, writing, and video calls.' },
  { name: 'NovaPhone X12', category: 'Smartphones', brand: 'Nova', price: 799, discountPrice: 699, stock: 30, rating: 4.6, tags: ['phone', 'flagship'], description: 'A flagship smartphone with a triple camera system and all-day battery.' },
  { name: 'NovaPhone Lite', category: 'Smartphones', brand: 'Nova', price: 399, stock: 45, rating: 4.0, tags: ['phone', 'budget'], description: 'A no-nonsense smartphone that covers the essentials without the flagship price tag.' },
  { name: 'Classic Oxford Shirt', category: "Men's Clothing", brand: 'Weston & Co', price: 49, stock: 60, rating: 4.3, tags: ['shirt', 'formal'], description: 'A tailored cotton oxford shirt that moves easily from the office to dinner.' },
  { name: 'Everyday Denim Jacket', category: "Men's Clothing", brand: 'Weston & Co', price: 89, discountPrice: 69, stock: 25, rating: 4.4, tags: ['jacket', 'casual'], description: 'A durable denim jacket with a relaxed fit for cooler days.' },
  { name: 'Stainless Steel Cookware Set', category: 'Home & Kitchen', brand: 'HearthLine', price: 159, stock: 15, rating: 4.7, tags: ['cookware', 'kitchen'], description: 'A 10-piece stainless steel cookware set that heats evenly and cleans up fast.' },
  { name: 'Ceramic Non-Stick Pan', category: 'Home & Kitchen', brand: 'HearthLine', price: 39, stock: 40, rating: 4.1, tags: ['cookware', 'kitchen'], description: 'A ceramic-coated non-stick pan for low-oil, everyday cooking.' },
];

async function seed() {
  await connectDB();

  console.log('[seed] clearing existing catalog data...');
  await Product.deleteMany({});
  await Category.deleteMany({});

  console.log('[seed] creating categories...');
  const categoryMap = {};

  // First pass: top-level categories (no parent).
  for (const def of categoryDefs.filter((c) => !c.parentName)) {
    const cat = await Category.create({ name: def.name, slug: slugify(def.name) });
    categoryMap[def.name] = cat;
  }

  // Second pass: child categories, now that parents exist.
  for (const def of categoryDefs.filter((c) => c.parentName)) {
    const parent = categoryMap[def.parentName];
    const cat = await Category.create({ name: def.name, slug: slugify(def.name), parent: parent._id });
    categoryMap[def.name] = cat;
  }

  console.log('[seed] creating products...');
  for (const def of productDefs) {
    const category = categoryMap[def.category];
    await Product.create({
      ...def,
      category: category._id,
      slug: slugify(def.name),
    });
  }

  console.log(`[seed] done: ${Object.keys(categoryMap).length} categories, ${productDefs.length} products`);
  await mongoose.connection.close();
  process.exit(0);
}

seed().catch((err) => {
  console.error('[seed] failed:', err);
  process.exit(1);
});
