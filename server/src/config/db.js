const mongoose = require('mongoose');

/**
 * Isolated DB connection so it can be swapped/mocked independently of
 * the rest of the app (e.g. in tests, or if you later move to a
 * managed cluster).
 */
async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecommerce-catalog';

  try {
    await mongoose.connect(uri);
    console.log(`[db] MongoDB connected -> ${uri}`);
  } catch (err) {
    console.error('[db] MongoDB connection error:', err.message);
    process.exit(1);
  }

  mongoose.connection.on('disconnected', () => {
    console.warn('[db] MongoDB disconnected');
  });
}

module.exports = connectDB;
