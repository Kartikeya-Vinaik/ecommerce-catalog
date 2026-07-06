require('dotenv').config();
const createApp = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();

  const app = createApp();

  const server = app.listen(PORT, () => {
    console.log(`[server] Listening on port ${PORT}`);
  });

  process.on('SIGINT', () => {
    console.log('\n[server] shutting down...');
    server.close(() => process.exit(0));
  });
}

start().catch((err) => {
  console.error('[server] fatal startup error:', err);
  process.exit(1);
});
