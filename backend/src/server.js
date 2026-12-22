import dotenv from 'dotenv';
import { createApp } from './app.js';
import { startDatabaseConnectionManager } from './config/db.js';
import { validateEnvironment } from './config/env.js';
import { ensureUploadsDir } from './services/mediaStorage.js';

dotenv.config();

const PORT = Number(process.env.PORT) || 5000;
const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/art_painting_portfolio';

async function startServer() {
  validateEnvironment();
  await ensureUploadsDir();

  const dbManager = startDatabaseConnectionManager(MONGODB_URI, {
    retryDelayMs: 10000,
  });

  await dbManager.connectInitial();

  const app = createApp();
  const server = app.listen(PORT, () => {
    console.log(`Art & Painting Portfolio API listening on http://localhost:${PORT}`);
  });

  let shuttingDown = false;
  async function shutdown(signal) {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`Received ${signal}. Shutting down gracefully...`);

    server.close(async () => {
      try {
        await dbManager.stopDatabase();
      } catch (err) {
        console.error('Error closing database connection:', err.message);
      } finally {
        process.exit(0);
      }
    });

    setTimeout(() => process.exit(1), 5000).unref();
  }

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((err) => {
  console.error('Startup failed:', err.message);
  process.exit(1);
});
