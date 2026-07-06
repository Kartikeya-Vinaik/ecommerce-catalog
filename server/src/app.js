const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

/**
 * API-driven, stateless Express app. The frontend (React, or any other
 * client — mobile app, Postman, another service) only ever talks to this
 * over HTTP/JSON; there's no server-rendered HTML or session state tying
 * the two together, which is what makes horizontal scaling straightforward
 * later (see README's scaling notes).
 */
function createApp() {
  const app = express();

  app.use(helmet()); // sensible security headers by default
  app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
  app.use(express.json({ limit: '1mb' }));

  // Strips any keys starting with "$" or containing "." from req.body/query/params —
  // blocks MongoDB operator-injection attacks (e.g. { "price": { "$gt": "" } }).
  app.use(mongoSanitize());

  app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

  app.use('/api/products', productRoutes);
  app.use('/api/categories', categoryRoutes);

  app.use('/api', notFoundHandler);
  app.use(errorHandler); // must be registered last

  return app;
}

module.exports = createApp;
