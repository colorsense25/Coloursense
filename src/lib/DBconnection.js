import mongoose from 'mongoose';

const connectionCache = globalThis.__mongooseConnectionCache || {
  connection: null,
  promise: null,
};
globalThis.__mongooseConnectionCache = connectionCache;

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URII;
    if (!uri) {
      throw new Error('MONGO_URI is not defined in .env.local');
    }

    if (mongoose.connection.readyState === 1) {
      connectionCache.connection = mongoose.connection;
      return connectionCache.connection;
    }

    if (mongoose.connection.readyState === 0 && connectionCache.connection) {
      connectionCache.connection = null;
      connectionCache.promise = null;
    }

    if (!connectionCache.promise) {
      connectionCache.promise = mongoose.connect(uri)
        .then(() => {
          connectionCache.connection = mongoose.connection;
          console.log('✅ Connected to the database');
          return connectionCache.connection;
        })
        .catch((error) => {
          connectionCache.promise = null;
          throw error;
        });
    }

    return await connectionCache.promise;
  } catch (err) {
    console.error('❌ Database connection error:', err.message);
    throw err;
  }
};

export default connectDB;
