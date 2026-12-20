import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';
import { NhanVien } from './models/index.js';
import { runSeed } from './seed.js';

const PORT = Number(process.env.PORT || 8000);

async function start() {
  try {
    await connectDB();
    const empCount = await NhanVien.countDocuments();
    if (empCount === 0) {
      console.log('[Startup] Empty database detected — auto-seeding all 27 VNPT ERP collections...');
      await runSeed();
    }
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`[VNPT ERP API] Running on http://localhost:${PORT}`);
      console.log(`[VNPT ERP API] Health check -> http://localhost:${PORT}/api/health`);
    });
  } catch (err) {
    console.error('[Startup] Failed to connect MongoDB:', err.message);
    process.exit(1);
  }
}

start();
