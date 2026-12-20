import mongoose from 'mongoose';

const globalCache = (globalThis.__vnptMongoCache ||= {
  conn: null,
  promise: null,
  listenersAttached: false,
});

export function getMongoUri() {
  const envUri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (envUri && envUri.trim()) {
    return envUri.trim();
  }
  if (process.env.VERCEL) {
    return null;
  }
  return 'mongodb://127.0.0.1:27017/vnpt_erp';
}

export async function connectDB() {
  if (globalCache.conn && mongoose.connection.readyState === 1) {
    return globalCache.conn;
  }

  const uri = getMongoUri();
  if (!uri) {
    const err = new Error(
      'Chưa cấu hình biến môi trường MONGO_URI (hoặc MONGODB_URI) trên Vercel. Vui lòng kết nối MongoDB Atlas trong Vercel Integrations hoặc thêm MONGO_URI vào Environment Variables rồi Redeploy.'
    );
    err.code = 'MISSING_MONGO_URI';
    throw err;
  }

  mongoose.set('strictQuery', true);

  if (!globalCache.listenersAttached) {
    mongoose.connection.on('connected', () => {
      console.log(`[MongoDB] Connected -> ${mongoose.connection.host}/${mongoose.connection.name}`);
    });
    mongoose.connection.on('error', (err) => {
      console.error('[MongoDB] Connection error:', err.message);
    });
    mongoose.connection.on('disconnected', () => {
      globalCache.conn = null;
      console.warn('[MongoDB] Disconnected');
    });
    globalCache.listenersAttached = true;
  }

  if (!globalCache.promise) {
    globalCache.promise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 8000,
        maxPoolSize: 10,
      })
      .then((m) => {
        globalCache.conn = m.connection;
        return m.connection;
      })
      .catch((err) => {
        globalCache.promise = null;
        globalCache.conn = null;
        throw err;
      });
  }

  return globalCache.promise;
}
