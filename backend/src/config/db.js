import mongoose from 'mongoose';

export async function connectDatabase(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is required.');
  }

  // Avoid creating duplicate connections if already connected or connecting
  if (mongoose.connection.readyState === 1 || mongoose.connection.readyState === 2) {
    return mongoose.connection;
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });

  return mongoose.connection;
}

export function startDatabaseConnectionManager(uri, { retryDelayMs = 10000 } = {}) {
  let retryTimer = null;
  let stopped = false;

  function clearRetryTimer() {
    if (retryTimer) {
      clearTimeout(retryTimer);
      retryTimer = null;
    }
  }

  function scheduleReconnect() {
    if (stopped || retryTimer) return;
    retryTimer = setTimeout(async () => {
      retryTimer = null;
      await attemptConnection();
    }, retryDelayMs);
  }

  async function attemptConnection() {
    if (stopped) return;
    if (mongoose.connection.readyState === 1 || mongoose.connection.readyState === 2) {
      return;
    }

    try {
      await connectDatabase(uri);
    } catch (err) {
      console.error('MongoDB connection failed:', err.message);
      if (!stopped) {
        console.error(
          `Will retry MongoDB connection in ${Math.round(retryDelayMs / 1000)}s.`
        );
        scheduleReconnect();
      }
    }
  }

  mongoose.connection.on('connected', () => {
    clearRetryTimer();
    console.log('Connected to MongoDB');
  });

  mongoose.connection.on('disconnected', () => {
    if (!stopped) {
      console.warn('MongoDB disconnected.');
      scheduleReconnect();
    }
  });

  async function stopDatabase() {
    stopped = true;
    clearRetryTimer();
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }

  return {
    connectInitial: attemptConnection,
    stopDatabase,
  };
}
