import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import {
  PhongBan, ChucVu, NhanVien, HopDong, BangCong, BangLuong, TaiKhoan,
  Kho, LoaiNVL, NguyenVatLieu, NhaCungCap, SanPham, TonKho,
  PhieuNhapNVL, PhieuNhapSP, PhieuXuatNVL, PhieuXuatSP, DeNghiBoSungSanPham,
  LenhSanXuat, CongDoan, BanThanhPham, PhieuYeuCauNVL, PhieuYeuCauBTP,
  TienDoSanXuat, PhieuNghiemThu, PhieuSanXuatBu, PhieuYeuCauXuatSP,
} from './models/index.js';
import warehouseRouter from './routes/warehouse.js';
import productionRouter from './routes/production.js';
import hrRouter from './routes/hr.js';
import { handleMongoError, sendError } from './utils/helpers.js';

const app = express();
const PORT = Number(process.env.PORT || 8000);

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

const ALL_COLLECTIONS = {
  phong_ban: PhongBan,
  chuc_vu: ChucVu,
  nhan_vien: NhanVien,
  hop_dong: HopDong,
  bang_cong: BangCong,
  bang_luong: BangLuong,
  tai_khoan: TaiKhoan,
  kho: Kho,
  loai_nvl: LoaiNVL,
  nguyen_vat_lieu: NguyenVatLieu,
  nha_cung_cap: NhaCungCap,
  san_pham: SanPham,
  ton_kho: TonKho,
  phieu_nhap_nvl: PhieuNhapNVL,
  phieu_nhap_sp: PhieuNhapSP,
  phieu_xuat_nvl: PhieuXuatNVL,
  phieu_xuat_sp: PhieuXuatSP,
  de_nghi_bo_sung_sp: DeNghiBoSungSanPham,
  lenh_san_xuat: LenhSanXuat,
  cong_doan: CongDoan,
  ban_thanh_pham: BanThanhPham,
  phieu_yeu_cau_nvl: PhieuYeuCauNVL,
  phieu_yeu_cau_btp: PhieuYeuCauBTP,
  tien_do_san_xuat: TienDoSanXuat,
  phieu_nghiem_thu: PhieuNghiemThu,
  phieu_san_xuat_bu: PhieuSanXuatBu,
  phieu_yeu_cau_xuat_sp: PhieuYeuCauXuatSP,
};

app.get('/', (_req, res) => {
  res.json({
    service: 'VNPT Enterprise ERP API (MongoDB)',
    version: '2.0.0',
    database: mongoose.connection.name || 'vnpt_erp',
    subsystems: ['warehouse (WMS)', 'production (MES)', 'hr (HRM)'],
    endpoints: {
      health: '/api/health',
      warehouse: '/api/warehouse/*',
      production: '/api/production/*',
      hr: '/api/hr/*',
    },
  });
});

app.get('/api/health', async (_req, res) => {
  try {
    await mongoose.connection.db.admin().ping();
    const counts = {};
    let totalDocuments = 0;
    await Promise.all(
      Object.entries(ALL_COLLECTIONS).map(async ([name, Model]) => {
        const c = await Model.countDocuments();
        counts[name] = c;
        totalDocuments += c;
      })
    );
    res.json({
      status: 'ok',
      database: 'mongodb',
      dbName: mongoose.connection.name,
      host: `${mongoose.connection.host}:${mongoose.connection.port}`,
      collectionsCount: Object.keys(counts).length,
      totalDocuments,
      counts,
    });
  } catch (err) {
    res.status(503).json({ status: 'error', database: 'mongodb', message: err.message });
  }
});

// Mount 3 ERP subsystems
app.use('/api/warehouse', warehouseRouter);
app.use('/api/production', productionRouter);
app.use('/api/hr', hrRouter);

// 404 fallback
app.use((req, res) => {
  sendError(res, 404, `API endpoint không tồn tại: ${req.method} ${req.originalUrl}`);
});

// Global MongoDB & Express error handler
app.use((err, _req, res, _next) => {
  handleMongoError(err, res);
});

async function start() {
  try {
    await connectDB();
    const empCount = await NhanVien.countDocuments();
    if (empCount === 0) {
      console.warn('[Startup] Database appears empty. Run `npm run seed` to populate all 27 VNPT ERP collections.');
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
