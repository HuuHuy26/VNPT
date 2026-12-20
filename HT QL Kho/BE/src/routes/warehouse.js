import { Router } from 'express';
import {
  Kho, LoaiNVL, NguyenVatLieu, NhaCungCap, SanPham, TonKho,
  PhieuNhapNVL, PhieuNhapSP, PhieuXuatNVL, PhieuXuatSP, DeNghiBoSungSanPham,
  NhanVien, PhongBan, ChucVu, PhieuYeuCauNVL, PhieuYeuCauXuatSP,
} from '../models/index.js';
import {
  todayISO, addDaysISO, compactDate, ciRegex, asyncHandler, toMap,
  sendError, decorateTonKho,
} from '../utils/helpers.js';

const router = Router();

// Shared helper to load common lookup maps for WMS hydration
async function loadLookupMaps() {
  const [sps, nvls, loais, nccs, khos, nvs] = await Promise.all([
    SanPham.find().lean(),
    NguyenVatLieu.find().lean(),
    LoaiNVL.find().lean(),
    NhaCungCap.find().lean(),
    Kho.find().lean(),
    NhanVien.find().lean(),
  ]);
  return {
    spMap: toMap(sps, 'maSanPham'),
    nvlMap: toMap(nvls, 'maNVL'),
    loaiMap: toMap(loais, 'maLoaiNVL'),
    nccMap: toMap(nccs, 'maNCC'),
    khoMap: toMap(khos, 'maKho'),
    nvMap: toMap(nvs, 'maNV'),
  };
}

// Compute next sequential code like PNNVL-20261220-01
async function nextDatedCode(Model, field, prefix) {
  const today = compactDate();
  const fullPrefix = `${prefix}-${today}-`;
  const last = await Model.findOne({ [field]: new RegExp(`^${fullPrefix}`) })
    .sort({ [field]: -1 })
    .lean();
  let seq = 1;
  if (last && last[field]) {
    const tail = last[field].slice(fullPrefix.length);
    const parsed = parseInt(tail, 10);
    if (!Number.isNaN(parsed)) seq = parsed + 1;
  }
  return `${fullPrefix}${String(seq).padStart(2, '0')}`;
}

async function generateNextTonKhoCode(prefix = 'LOT') {
  const ts = compactDate();
  const rand = String(Math.floor(100 + Math.random() * 900));
  const candidate = `${prefix}-${ts}-${rand}`;
  const exists = await TonKho.exists({ maTonKho: candidate });
  return exists ? `${prefix}-${ts}-${Date.now().toString().slice(-4)}` : candidate;
}

function hydrateReceiptChiTiets(chiTiets = [], maps, tonKhoMap) {
  return chiTiets.map((ct) => {
    const tkRaw = ct.maTonKho ? tonKhoMap?.get(ct.maTonKho) || null : null;
    const tk = tkRaw ? decorateTonKho(tkRaw, maps) : null;
    const spCode = ct.maSanPham || ct.maSP || tkRaw?.maSanPham || tkRaw?.maSP || null;
    const sp = spCode ? maps.spMap.get(spCode) || null : null;
    return {
      ...ct,
      tonKho: tk,
      ton_kho: tk,
      sanPham: sp,
      san_pham: sp,
    };
  });
}

function hydrateNVL(doc, loaiMap) {
  const loai = doc.maLoaiNVL ? loaiMap.get(doc.maLoaiNVL) || null : null;
  return { ...doc, loaiNVL: loai, loai_n_v_l: loai, loai_nvl: loai };
}

async function syncTonKhoTotal(maTonKho) {
  const doc = await TonKho.findOne({ maTonKho });
  if (doc) {
    await doc.save(); // Triggers pre-save hook to recompute tongDungTichQuyDoi & maSP/maSanPham
  }
  return doc;
}

// =============================================================================
// 1. MASTER DATA
// =============================================================================

router.get('/master-data/material-types', asyncHandler(async (_req, res) => {
  const data = await LoaiNVL.find().sort({ maLoaiNVL: 1 }).lean();
  res.json({ success: true, data });
}));

router.get('/master-data/materials', asyncHandler(async (req, res) => {
  const { keyword, maLoaiNVL } = req.query;
  const filter = {};
  if (maLoaiNVL) filter.maLoaiNVL = maLoaiNVL;
  if (keyword) {
    const rx = ciRegex(keyword);
    filter.$or = [{ maNVL: rx }, { tenNVL: rx }];
  }
  const [list, loais] = await Promise.all([
    NguyenVatLieu.find(filter).sort({ maNVL: 1 }).lean(),
    LoaiNVL.find().lean(),
  ]);
  const loaiMap = toMap(loais, 'maLoaiNVL');
  res.json({ success: true, data: list.map((d) => hydrateNVL(d, loaiMap)) });
}));

router.post('/master-data/materials', asyncHandler(async (req, res) => {
  const { maNVL, maLoaiNVL, tenNVL, donVi, ghiChu, hanSuDung } = req.body;
  if (!tenNVL?.trim()) return sendError(res, 422, 'Tên nguyên vật liệu không được để trống.');
  let code = maNVL?.trim();
  if (!code) {
    const count = await NguyenVatLieu.countDocuments();
    code = `NVL${String(count + 1).padStart(3, '0')}`;
    while (await NguyenVatLieu.exists({ maNVL: code })) {
      code = `NVL${String(Math.floor(100 + Math.random() * 899))}`;
    }
  }
  const created = await NguyenVatLieu.create({
    maNVL: code,
    maLoaiNVL: maLoaiNVL || null,
    tenNVL: tenNVL.trim(),
    donVi: donVi || 'Cái',
    ghiChu: ghiChu || null,
    hanSuDung: hanSuDung || '24 tháng',
  });
  const loai = created.maLoaiNVL ? await LoaiNVL.findOne({ maLoaiNVL: created.maLoaiNVL }).lean() : null;
  res.status(201).json({
    success: true,
    message: 'Đã thêm nguyên vật liệu vào MongoDB.',
    data: { ...created.toObject(), loaiNVL: loai, loai_n_v_l: loai },
  });
}));

router.put('/master-data/materials/:id', asyncHandler(async (req, res) => {
  const updated = await NguyenVatLieu.findOneAndUpdate(
    { maNVL: req.params.id },
    {
      $set: {
        ...(req.body.maLoaiNVL !== undefined && { maLoaiNVL: req.body.maLoaiNVL }),
        ...(req.body.tenNVL !== undefined && { tenNVL: String(req.body.tenNVL).trim() }),
        ...(req.body.donVi !== undefined && { donVi: req.body.donVi }),
        ...(req.body.ghiChu !== undefined && { ghiChu: req.body.ghiChu }),
        ...(req.body.hanSuDung !== undefined && { hanSuDung: req.body.hanSuDung }),
      },
    },
    { new: true, runValidators: true }
  ).lean();
  if (!updated) return sendError(res, 404, `Không tìm thấy NVL mã ${req.params.id}.`);
  res.json({ success: true, message: 'Đã cập nhật nguyên vật liệu.', data: updated });
}));

router.delete('/master-data/materials/:id', asyncHandler(async (req, res) => {
  const inStock = await TonKho.exists({ maNVL: req.params.id });
  if (inStock) {
    return sendError(res, 409, `Không thể xóa NVL ${req.params.id} vì đang có lô hàng tồn kho liên kết.`);
  }
  const deleted = await NguyenVatLieu.findOneAndDelete({ maNVL: req.params.id }).lean();
  if (!deleted) return sendError(res, 404, `Không tìm thấy NVL mã ${req.params.id}.`);
  res.json({ success: true, message: `Đã xóa nguyên vật liệu ${req.params.id}.` });
}));

router.get('/master-data/products', asyncHandler(async (req, res) => {
  const { keyword, trangThai } = req.query;
  const filter = {};
  if (trangThai) filter.trangThai = trangThai;
  if (keyword) {
    const rx = ciRegex(keyword);
    filter.$or = [{ maSanPham: rx }, { tenSanPham: rx }];
  }
  const data = await SanPham.find(filter).sort({ maSanPham: 1 }).lean();
  res.json({ success: true, data });
}));

router.get('/master-data/suppliers', asyncHandler(async (req, res) => {
  const { keyword } = req.query;
  const filter = {};
  if (keyword) {
    const rx = ciRegex(keyword);
    filter.$or = [{ maNCC: rx }, { tenNCC: rx }, { maSoThue: rx }];
  }
  const data = await NhaCungCap.find(filter).sort({ maNCC: 1 }).lean();
  res.json({ success: true, data });
}));

router.post('/master-data/suppliers', asyncHandler(async (req, res) => {
  const { maNCC, tenNCC, maSoThue, diaChi, soDienThoai, email } = req.body;
  if (!tenNCC?.trim()) return sendError(res, 422, 'Tên nhà cung cấp không được để trống.');
  let code = maNCC?.trim();
  if (!code) {
    const count = await NhaCungCap.countDocuments();
    code = `NCC${String(count + 1).padStart(3, '0')}`;
    while (await NhaCungCap.exists({ maNCC: code })) {
      code = `NCC${String(Math.floor(100 + Math.random() * 899))}`;
    }
  }
  const created = await NhaCungCap.create({
    maNCC: code,
    tenNCC: tenNCC.trim(),
    maSoThue: maSoThue || null,
    diaChi: diaChi || null,
    soDienThoai: soDienThoai || null,
    email: email || null,
  });
  res.status(201).json({ success: true, message: 'Đã thêm nhà cung cấp.', data: created });
}));

router.put('/master-data/suppliers/:id', asyncHandler(async (req, res) => {
  const updated = await NhaCungCap.findOneAndUpdate(
    { maNCC: req.params.id },
    {
      $set: {
        ...(req.body.tenNCC !== undefined && { tenNCC: String(req.body.tenNCC).trim() }),
        ...(req.body.maSoThue !== undefined && { maSoThue: req.body.maSoThue }),
        ...(req.body.diaChi !== undefined && { diaChi: req.body.diaChi }),
        ...(req.body.soDienThoai !== undefined && { soDienThoai: req.body.soDienThoai }),
        ...(req.body.email !== undefined && { email: req.body.email }),
      },
    },
    { new: true, runValidators: true }
  ).lean();
  if (!updated) return sendError(res, 404, `Không tìm thấy NCC mã ${req.params.id}.`);
  res.json({ success: true, message: 'Đã cập nhật nhà cung cấp.', data: updated });
}));

router.delete('/master-data/suppliers/:id', asyncHandler(async (req, res) => {
  const referenced = await PhieuNhapNVL.exists({ maNCC: req.params.id });
  if (referenced) {
    return sendError(res, 409, `Không thể xóa NCC ${req.params.id} vì đã phát sinh phiếu nhập kho.`);
  }
  const deleted = await NhaCungCap.findOneAndDelete({ maNCC: req.params.id }).lean();
  if (!deleted) return sendError(res, 404, `Không tìm thấy NCC mã ${req.params.id}.`);
  res.json({ success: true, message: `Đã xóa nhà cung cấp ${req.params.id}.` });
}));

router.get('/master-data/warehouses', asyncHandler(async (req, res) => {
  const { keyword, loaiKho } = req.query;
  const filter = {};
  if (loaiKho) filter.loaiKho = loaiKho;
  if (keyword) {
    const rx = ciRegex(keyword);
    filter.$or = [{ maKho: rx }, { tenKho: rx }, { diaChi: rx }];
  }
  const [warehouses, lotCounts] = await Promise.all([
    Kho.find(filter).sort({ maKho: 1 }).lean(),
    TonKho.aggregate([{ $group: { _id: '$maKho', count: { $sum: 1 } } }]),
  ]);
  const countMap = new Map(lotCounts.map((r) => [r._id, r.count]));
  const data = warehouses.map((w) => ({
    ...w,
    ton_khos_count: countMap.get(w.maKho) || 0,
    tonKhosCount: countMap.get(w.maKho) || 0,
  }));
  res.json({ success: true, data });
}));

router.post('/master-data/warehouses', asyncHandler(async (req, res) => {
  const { maKho, tenKho, diaChi, loaiKho } = req.body;
  if (!maKho?.trim() || !tenKho?.trim()) {
    return sendError(res, 422, 'Mã kho và tên kho là bắt buộc.');
  }
  const created = await Kho.create({
    maKho: maKho.trim().toUpperCase(),
    tenKho: tenKho.trim(),
    diaChi: diaChi || null,
    loaiKho: loaiKho || 'Kho thành phẩm',
  });
  res.status(201).json({ success: true, message: 'Đã thêm kho mới.', data: { ...created.toObject(), ton_khos_count: 0 } });
}));

router.put('/master-data/warehouses/:id', asyncHandler(async (req, res) => {
  const updated = await Kho.findOneAndUpdate(
    { maKho: req.params.id },
    {
      $set: {
        ...(req.body.tenKho !== undefined && { tenKho: String(req.body.tenKho).trim() }),
        ...(req.body.diaChi !== undefined && { diaChi: req.body.diaChi }),
        ...(req.body.loaiKho !== undefined && { loaiKho: req.body.loaiKho }),
      },
    },
    { new: true, runValidators: true }
  ).lean();
  if (!updated) return sendError(res, 404, `Không tìm thấy kho ${req.params.id}.`);
  res.json({ success: true, message: 'Đã cập nhật kho.', data: updated });
}));

router.delete('/master-data/warehouses/:id', asyncHandler(async (req, res) => {
  const hasLots = await TonKho.exists({ maKho: req.params.id });
  if (hasLots) {
    return sendError(res, 409, `Không thể xóa kho ${req.params.id} vì đang chứa lô hàng tồn kho.`);
  }
  const deleted = await Kho.findOneAndDelete({ maKho: req.params.id }).lean();
  if (!deleted) return sendError(res, 404, `Không tìm thấy kho ${req.params.id}.`);
  res.json({ success: true, message: `Đã xóa kho ${req.params.id}.` });
}));

router.get('/master-data/staff', asyncHandler(async (_req, res) => {
  const [nvs, pbs, cvs] = await Promise.all([
    NhanVien.find({ trangThai: 'Đang làm việc' }).sort({ maNV: 1 }).lean(),
    PhongBan.find().lean(),
    ChucVu.find().lean(),
  ]);
  const pbMap = toMap(pbs, 'maPhongBan');
  const cvMap = toMap(cvs, 'maChucVu');
  const data = nvs.map((nv) => ({
    ...nv,
    phongBan: pbMap.get(nv.maPhongBan) || null,
    phong_ban: pbMap.get(nv.maPhongBan) || null,
    chucVu: cvMap.get(nv.maChucVu) || null,
    chuc_vu: cvMap.get(nv.maChucVu) || null,
  }));
  res.json({ success: true, data });
}));

// =============================================================================
// 2. INVENTORY, FEFO & REPLENISHMENTS
// =============================================================================

router.get('/inventory', asyncHandler(async (req, res) => {
  const { type, maSP, maSanPham, maNVL, maKho, keyword, trangThai } = req.query;
  const filter = {};
  if (type === 'product') filter.$or = [{ maSP: { $ne: null } }, { maSanPham: { $ne: null } }];
  if (type === 'material') filter.maNVL = { $ne: null };
  if (maSP || maSanPham) {
    const code = maSP || maSanPham;
    filter.$and = [...(filter.$and || []), { $or: [{ maSP: code }, { maSanPham: code }] }];
  }
  if (maNVL) filter.maNVL = maNVL;
  if (maKho) filter.maKho = maKho;
  if (trangThai) filter.trangThai = trangThai;
  if (keyword) {
    const rx = ciRegex(keyword);
    filter.$and = [...(filter.$and || []), { $or: [{ maTonKho: rx }, { tenTonKho: rx }, { maSP: rx }, { maNVL: rx }] }];
  }

  const [lots, maps] = await Promise.all([
    TonKho.find(filter).sort({ hanSuDung: 1, maTonKho: 1 }).lean(),
    loadLookupMaps(),
  ]);
  res.json({ success: true, data: lots.map((l) => decorateTonKho(l, maps)) });
}));

router.get('/inventory/fefo-suggestions', asyncHandler(async (req, res) => {
  const { maSP, maSanPham, maNVL } = req.query;
  const filter = { soLuongTonHienTai: { $gt: 0 } };
  if (maSP || maSanPham) {
    const code = maSP || maSanPham;
    filter.$or = [{ maSP: code }, { maSanPham: code }];
  } else if (maNVL) {
    filter.maNVL = maNVL;
  } else {
    filter.$or = [{ maSP: { $ne: null } }, { maSanPham: { $ne: null } }];
  }

  const [lots, maps] = await Promise.all([
    TonKho.find(filter).sort({ hanSuDung: 1, ngaySanXuat: 1 }).lean(),
    loadLookupMaps(),
  ]);
  const today = todayISO();
  const data = lots.map((l, idx) => {
    const daysLeft = l.hanSuDung
      ? Math.ceil((new Date(l.hanSuDung) - new Date(today)) / 86400000)
      : 9999;
    return {
      ...decorateTonKho(l, maps),
      fefoRank: idx + 1,
      daysUntilExpiry: daysLeft,
      isUrgent: daysLeft <= 30,
    };
  });
  res.json({ success: true, data });
}));

router.get('/inventory/alerts/near-expiry', asyncHandler(async (req, res) => {
  const days = Math.max(1, parseInt(req.query.days || '60', 10));
  const threshold = addDaysISO(days);
  const [lots, maps] = await Promise.all([
    TonKho.find({
      soLuongTonHienTai: { $gt: 0 },
      hanSuDung: { $ne: null, $lte: threshold },
    }).sort({ hanSuDung: 1 }).lean(),
    loadLookupMaps(),
  ]);
  res.json({ success: true, data: lots.map((l) => decorateTonKho(l, maps)) });
}));

router.get('/inventory/alerts/low-stock', asyncHandler(async (req, res) => {
  const minQty = Math.max(1, parseInt(req.query.min_qty || '500', 10));
  const [lots, maps] = await Promise.all([
    TonKho.find({ soLuongTonHienTai: { $lte: minQty } }).sort({ soLuongTonHienTai: 1 }).lean(),
    loadLookupMaps(),
  ]);
  res.json({ success: true, data: lots.map((l) => decorateTonKho(l, maps)) });
}));

router.get('/inventory/locations/products', asyncHandler(async (_req, res) => {
  const [lots, maps] = await Promise.all([
    TonKho.find({ $or: [{ maSP: { $ne: null } }, { maSanPham: { $ne: null } }] }).lean(),
    loadLookupMaps(),
  ]);
  const grouped = new Map();
  for (const l of lots) {
    const k = l.maKho || 'KHO-HL01';
    if (!grouped.has(k)) {
      grouped.set(k, { kho: maps.khoMap.get(k) || { maKho: k, tenKho: k }, totalQty: 0, lotCount: 0, lots: [] });
    }
    const g = grouped.get(k);
    g.totalQty += Number(l.soLuongTonHienTai || 0);
    g.lotCount += 1;
    g.lots.push(decorateTonKho(l, maps));
  }
  res.json({ success: true, data: Array.from(grouped.values()) });
}));

router.get('/inventory/locations/materials', asyncHandler(async (_req, res) => {
  const [lots, maps] = await Promise.all([
    TonKho.find({ maNVL: { $ne: null } }).lean(),
    loadLookupMaps(),
  ]);
  const grouped = new Map();
  for (const l of lots) {
    const k = l.maKho || 'KHO-SMT02';
    if (!grouped.has(k)) {
      grouped.set(k, { kho: maps.khoMap.get(k) || { maKho: k, tenKho: k }, totalQty: 0, lotCount: 0, lots: [] });
    }
    const g = grouped.get(k);
    g.totalQty += Number(l.soLuongTonHienTai || 0);
    g.lotCount += 1;
    g.lots.push(decorateTonKho(l, maps));
  }
  res.json({ success: true, data: Array.from(grouped.values()) });
}));

router.get('/inventory/replenishments/next-code', asyncHandler(async (_req, res) => {
  const last = await DeNghiBoSungSanPham.findOne({ maDeNghi: /^DN-VNPT-/ }).sort({ maDeNghi: -1 }).lean();
  let seq = 1;
  if (last?.maDeNghi) {
    const n = parseInt(last.maDeNghi.replace('DN-VNPT-', ''), 10);
    if (!Number.isNaN(n)) seq = n + 1;
  }
  res.json({ success: true, nextCode: `DN-VNPT-${String(seq).padStart(3, '0')}` });
}));

router.get('/inventory/replenishments', asyncHandler(async (req, res) => {
  const { trangThai } = req.query;
  const filter = trangThai ? { trangThai } : {};
  const [list, maps] = await Promise.all([
    DeNghiBoSungSanPham.find(filter).sort({ ngayDeNghi: -1, maDeNghi: -1 }).lean(),
    loadLookupMaps(),
  ]);
  const data = list.map((d) => ({
    ...d,
    sanPham: maps.spMap.get(d.maSanPham) || null,
    san_pham: maps.spMap.get(d.maSanPham) || null,
    kho: maps.khoMap.get(d.maKho) || null,
    nhanVien: maps.nvMap.get(d.maNV) || null,
    nhan_vien: maps.nvMap.get(d.maNV) || null,
  }));
  res.json({ success: true, data });
}));

router.post('/inventory/replenishments', asyncHandler(async (req, res) => {
  const { maDeNghi, maSanPham, maKho, soLuong, ngayCanHang, maNV, ghiChu } = req.body;
  if (!maSanPham || !maKho || !soLuong || Number(soLuong) <= 0) {
    return sendError(res, 422, 'Vui lòng nhập đầy đủ mã sản phẩm, mã kho và số lượng > 0.');
  }
  let code = maDeNghi?.trim();
  if (!code) {
    const count = await DeNghiBoSungSanPham.countDocuments();
    code = `DN-VNPT-${String(count + 1).padStart(3, '0')}`;
    while (await DeNghiBoSungSanPham.exists({ maDeNghi: code })) {
      code = `DN-VNPT-${String(Math.floor(100 + Math.random() * 899))}`;
    }
  }
  const created = await DeNghiBoSungSanPham.create({
    maDeNghi: code,
    maSanPham,
    maKho,
    soLuong: Number(soLuong),
    ngayDeNghi: todayISO(),
    ngayCanHang: ngayCanHang || addDaysISO(10),
    trangThai: 'ChoDuyet',
    maNV: maNV || 'NV001',
    ghiChu: ghiChu || null,
  });
  res.status(201).json({ success: true, message: 'Đã lập đề nghị bổ sung sản phẩm.', data: created });
}));

router.put('/inventory/replenishments/:id/status', asyncHandler(async (req, res) => {
  const { trangThai, ghiChu } = req.body;
  const updated = await DeNghiBoSungSanPham.findOneAndUpdate(
    { maDeNghi: req.params.id },
    { $set: { trangThai, ...(ghiChu !== undefined && { ghiChu }) } },
    { new: true }
  ).lean();
  if (!updated) return sendError(res, 404, `Không tìm thấy đề nghị ${req.params.id}.`);
  res.json({ success: true, message: 'Đã cập nhật trạng thái đề nghị.', data: updated });
}));

// =============================================================================
// 3. INBOUND — RAW MATERIALS (PhieuNhapNVL)
// =============================================================================

router.get('/inbound/raw-materials/next-code', asyncHandler(async (_req, res) => {
  const nextCode = await nextDatedCode(PhieuNhapNVL, 'maPhieuNhapNVL', 'PNNVL');
  res.json({ success: true, nextCode });
}));

router.get('/inbound/raw-materials', asyncHandler(async (req, res) => {
  const { trangThai, maNCC } = req.query;
  const filter = {};
  if (trangThai) filter.trangThai = trangThai;
  if (maNCC) filter.maNCC = maNCC;

  const [list, lots, maps] = await Promise.all([
    PhieuNhapNVL.find(filter).sort({ ngayNhap: -1, maPhieuNhapNVL: -1 }).lean(),
    TonKho.find().lean(),
    loadLookupMaps(),
  ]);
  const lotMap = toMap(lots, 'maTonKho');
  const data = list.map((p) => {
    const chiTiets = hydrateReceiptChiTiets(p.chiTiets, maps, lotMap);
    const ncc = maps.nccMap.get(p.maNCC) || null;
    const nvTao = maps.nvMap.get(p.maNVTao) || null;
    const nvNhan = maps.nvMap.get(p.maNVNhan) || null;
    return {
      ...p,
      chiTiets,
      chi_tiets: chiTiets,
      nhaCungCap: ncc,
      nha_cung_cap: ncc,
      nhanVienTao: nvTao,
      nhan_vien_tao: nvTao,
      nhanVienNhan: nvNhan,
      nhan_vien_nhan: nvNhan,
    };
  });
  res.json({ success: true, data });
}));

router.get('/inbound/raw-materials/:id', asyncHandler(async (req, res) => {
  const doc = await PhieuNhapNVL.findOne({ maPhieuNhapNVL: req.params.id }).lean();
  if (!doc) return sendError(res, 404, `Không tìm thấy phiếu nhập NVL ${req.params.id}.`);
  const [lots, maps] = await Promise.all([TonKho.find().lean(), loadLookupMaps()]);
  const lotMap = toMap(lots, 'maTonKho');
  const chiTiets = hydrateReceiptChiTiets(doc.chiTiets, maps, lotMap);
  res.json({
    success: true,
    data: {
      ...doc,
      chiTiets,
      chi_tiets: chiTiets,
      nhaCungCap: maps.nccMap.get(doc.maNCC) || null,
      nha_cung_cap: maps.nccMap.get(doc.maNCC) || null,
    },
  });
}));

router.post('/inbound/raw-materials', asyncHandler(async (req, res) => {
  const { maPhieuNhapNVL, maNCC, maNVTao, maNVNhan, ngayNhap, ghiChu } = req.body;
  const rawItems = req.body.items || req.body.chiTiets || req.body.chi_tiets || [];
  if (!maNCC) return sendError(res, 422, 'Vui lòng chọn nhà cung cấp.');
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return sendError(res, 422, 'Phiếu nhập NVL phải có ít nhất 1 dòng nguyên vật liệu.');
  }

  const code = maPhieuNhapNVL?.trim() || await nextDatedCode(PhieuNhapNVL, 'maPhieuNhapNVL', 'PNNVL');
  const chiTiets = [];

  for (const item of rawItems) {
    const qty = Number(item.soLuong || 0);
    if (qty <= 0) return sendError(res, 422, 'Số lượng nhập phải lớn hơn 0.');
    const price = Number(item.donGia || 0);
    let maTonKho = item.maTonKho?.trim();

    if (maTonKho) {
      const existingLot = await TonKho.findOne({ maTonKho });
      if (!existingLot && item.maNVL) {
        const nvl = await NguyenVatLieu.findOne({ maNVL: item.maNVL }).lean();
        await TonKho.create({
          maTonKho,
          tenTonKho: item.tenTonKho || `Lô ${nvl?.tenNVL || item.maNVL}`,
          maKho: item.maKho || 'KHO-SMT02', // Default valid VNPT cleanroom warehouse
          maNVL: item.maNVL,
          ngaySanXuat: item.ngaySanXuat || todayISO(),
          hanSuDung: item.hanSuDung || addDaysISO(730),
          soLuongNhap: 0,
          soLuongTonHienTai: 0,
          dungTichDonVi: Number(item.dungTichDonVi || 1),
          donViDoLuong: item.donViDoLuong || (nvl?.donVi || 'cái').toLowerCase(),
          soLuongDongGoi: Number(item.soLuongDongGoi || 1),
          trangThaiHSD: 'Còn hạn',
          trangThaiChatLuong: 'Đạt',
          trangThai: 'Chờ nhập kho',
        });
      }
    } else if (item.maNVL) {
      const nvl = await NguyenVatLieu.findOne({ maNVL: item.maNVL }).lean();
      maTonKho = await generateNextTonKhoCode(`LOT-${item.maNVL}`);
      await TonKho.create({
        maTonKho,
        tenTonKho: item.tenTonKho || `Lô ${nvl?.tenNVL || item.maNVL}`,
        maKho: item.maKho || 'KHO-SMT02',
        maNVL: item.maNVL,
        ngaySanXuat: item.ngaySanXuat || todayISO(),
        hanSuDung: item.hanSuDung || addDaysISO(730),
        soLuongNhap: 0,
        soLuongTonHienTai: 0,
        dungTichDonVi: Number(item.dungTichDonVi || 1),
        donViDoLuong: item.donViDoLuong || (nvl?.donVi || 'cái').toLowerCase(),
        soLuongDongGoi: Number(item.soLuongDongGoi || 1),
        trangThaiHSD: 'Còn hạn',
        trangThaiChatLuong: 'Đạt',
        trangThai: 'Chờ nhập kho',
      });
    } else {
      return sendError(res, 422, 'Mỗi dòng phải có mã lô (maTonKho) hoặc mã NVL (maNVL).');
    }

    chiTiets.push({
      maTonKho,
      soLuong: qty,
      donGia: price,
      thanhTien: Number(item.thanhTien || qty * price),
      ngaySanXuat: item.ngaySanXuat || todayISO(),
      hanSuDung: item.hanSuDung || addDaysISO(730),
      ghiChu: item.ghiChu || null,
    });
  }

  const created = await PhieuNhapNVL.create({
    maPhieuNhapNVL: code,
    maNCC,
    maNVTao: maNVTao || 'NV001',
    maNVNhan: maNVNhan || 'NV006',
    ngayNhap: ngayNhap || todayISO(),
    trangThai: 'Chờ duyệt',
    ghiChu: ghiChu || null,
    chiTiets,
  });

  res.status(201).json({
    success: true,
    message: `Đã lập phiếu nhập NVL ${code} thành công.`,
    data: { ...created.toObject(), chi_tiets: created.chiTiets },
  });
}));

router.put('/inbound/raw-materials/:id', asyncHandler(async (req, res) => {
  const doc = await PhieuNhapNVL.findOne({ maPhieuNhapNVL: req.params.id });
  if (!doc) return sendError(res, 404, `Không tìm thấy phiếu nhập NVL ${req.params.id}.`);
  if (doc.trangThai === 'Hoàn thành') {
    return sendError(res, 400, 'Không thể sửa phiếu nhập NVL đã hoàn thành.');
  }
  if (req.body.maNCC) doc.maNCC = req.body.maNCC;
  if (req.body.ngayNhap) doc.ngayNhap = req.body.ngayNhap;
  if (req.body.ghiChu !== undefined) doc.ghiChu = req.body.ghiChu;
  const rawItems = req.body.items || req.body.chiTiets || req.body.chi_tiets;
  if (Array.isArray(rawItems) && rawItems.length > 0) {
    doc.chiTiets = rawItems.map((item) => ({
      maTonKho: item.maTonKho,
      soLuong: Number(item.soLuong || 1),
      donGia: Number(item.donGia || 0),
      thanhTien: Number(item.thanhTien || Number(item.soLuong || 1) * Number(item.donGia || 0)),
      ngaySanXuat: item.ngaySanXuat || todayISO(),
      hanSuDung: item.hanSuDung || null,
      ghiChu: item.ghiChu || null,
    }));
  }
  await doc.save();
  res.json({ success: true, message: 'Đã cập nhật phiếu nhập NVL.', data: doc });
}));

router.delete('/inbound/raw-materials/:id', asyncHandler(async (req, res) => {
  const doc = await PhieuNhapNVL.findOne({ maPhieuNhapNVL: req.params.id });
  if (!doc) return sendError(res, 404, `Không tìm thấy phiếu nhập NVL ${req.params.id}.`);
  if (doc.trangThai === 'Hoàn thành') {
    return sendError(res, 400, 'Không thể xóa phiếu đã hoàn thành nhập kho.');
  }
  await doc.deleteOne();
  res.json({ success: true, message: `Đã xóa phiếu nhập NVL ${req.params.id}.` });
}));

router.put('/inbound/raw-materials/:id/approve', asyncHandler(async (req, res) => {
  const doc = await PhieuNhapNVL.findOneAndUpdate(
    { maPhieuNhapNVL: req.params.id, trangThai: 'Chờ duyệt' },
    { $set: { trangThai: 'Đã duyệt' } },
    { new: true }
  ).lean();
  if (!doc) return sendError(res, 400, 'Phiếu không tồn tại hoặc không ở trạng thái Chờ duyệt.');
  res.json({ success: true, message: 'Đã duyệt phiếu nhập NVL.', data: doc });
}));

router.put('/inbound/raw-materials/:id/reject', asyncHandler(async (req, res) => {
  const reason = req.body?.lyDo || req.body?.ghiChu || 'Từ chối theo yêu cầu kiểm định';
  const doc = await PhieuNhapNVL.findOneAndUpdate(
    { maPhieuNhapNVL: req.params.id, trangThai: { $in: ['Chờ duyệt', 'Đã duyệt'] } },
    { $set: { trangThai: 'Đã hủy', ghiChu: reason } },
    { new: true }
  ).lean();
  if (!doc) return sendError(res, 400, 'Không thể từ chối phiếu này.');
  res.json({ success: true, message: 'Đã từ chối phiếu nhập NVL.', data: doc });
}));

router.put('/inbound/raw-materials/:id/complete', asyncHandler(async (req, res) => {
  const doc = await PhieuNhapNVL.findOne({ maPhieuNhapNVL: req.params.id });
  if (!doc) return sendError(res, 404, `Không tìm thấy phiếu nhập NVL ${req.params.id}.`);
  if (doc.trangThai === 'Hoàn thành') {
    return sendError(res, 400, 'Phiếu này đã được nhập kho trước đó.');
  }
  if (doc.trangThai !== 'Đã duyệt') {
    return sendError(res, 400, 'Phiếu phải được duyệt trước khi hoàn thành nhập kho.');
  }

  for (const ct of doc.chiTiets) {
    const qty = Number(ct.soLuong || 0);
    await TonKho.findOneAndUpdate(
      { maTonKho: ct.maTonKho },
      {
        $inc: { soLuongNhap: qty, soLuongTonHienTai: qty },
        $set: { trangThai: 'Còn hạn', trangThaiHSD: 'Còn hạn' },
      }
    );
    await syncTonKhoTotal(ct.maTonKho);
  }

  doc.trangThai = 'Hoàn thành';
  await doc.save();
  res.json({ success: true, message: 'Đã hoàn thành nhập kho NVL và cộng tồn kho MongoDB.', data: doc });
}));

// =============================================================================
// 4. INBOUND — FINISHED PRODUCTS (PhieuNhapSP)
// =============================================================================

router.get('/inbound/products/next-code', asyncHandler(async (_req, res) => {
  const nextCode = await nextDatedCode(PhieuNhapSP, 'maPhieuNhapSP', 'PNSP');
  res.json({ success: true, nextCode });
}));

router.get('/inbound/products/pending-handovers', asyncHandler(async (_req, res) => {
  const [list, maps] = await Promise.all([
    PhieuYeuCauXuatSP.find({ trangThai: { $ne: 'Hoàn thành' } }).sort({ ngayYeuCau: -1 }).lean(),
    loadLookupMaps(),
  ]);
  const data = list.map((h) => ({
    ...h,
    nhanVien: maps.nvMap.get(h.maNhanVien) || null,
    nhan_vien: maps.nvMap.get(h.maNhanVien) || null,
    chi_tiets: (h.chiTiets || []).map((c) => ({
      ...c,
      sanPham: maps.spMap.get(c.maSanPham) || null,
      san_pham: maps.spMap.get(c.maSanPham) || null,
    })),
    chiTiets: (h.chiTiets || []).map((c) => ({
      ...c,
      sanPham: maps.spMap.get(c.maSanPham) || null,
      san_pham: maps.spMap.get(c.maSanPham) || null,
    })),
  }));
  res.json({ success: true, data });
}));

router.get('/inbound/products', asyncHandler(async (req, res) => {
  const { trangThai } = req.query;
  const filter = trangThai ? { trangThai } : {};
  const [list, lots, maps] = await Promise.all([
    PhieuNhapSP.find(filter).sort({ ngayNhap: -1, maPhieuNhapSP: -1 }).lean(),
    TonKho.find().lean(),
    loadLookupMaps(),
  ]);
  const lotMap = toMap(lots, 'maTonKho');
  const data = list.map((p) => {
    const chiTiets = hydrateReceiptChiTiets(p.chiTiets, maps, lotMap);
    return {
      ...p,
      chiTiets,
      chi_tiets: chiTiets,
      nhanVienTao: maps.nvMap.get(p.maNVTao) || null,
      nhan_vien_tao: maps.nvMap.get(p.maNVTao) || null,
      nhanVienNhan: maps.nvMap.get(p.maNVNhan) || null,
      nhan_vien_nhan: maps.nvMap.get(p.maNVNhan) || null,
    };
  });
  res.json({ success: true, data });
}));

router.post('/inbound/products', asyncHandler(async (req, res) => {
  const { maPhieuNhapSP, maXuong, maNVTao, maNVNhan, ngayNhap, ghiChu, maPhieuYCXSP } = req.body;
  const rawItems = req.body.items || req.body.chiTiets || req.body.chi_tiets || [];
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return sendError(res, 422, 'Phiếu nhập thành phẩm phải có ít nhất 1 sản phẩm.');
  }
  const code = maPhieuNhapSP?.trim() || await nextDatedCode(PhieuNhapSP, 'maPhieuNhapSP', 'PNSP');
  const chiTiets = rawItems.map((item) => {
    const spCode = item.maSanPham || item.maSP;
    const qty = Number(item.soLuong || item.soLuongNhap || 0);
    return {
      maSP: spCode,
      maSanPham: spCode,
      maTonKho: item.maTonKho || null,
      soLuong: qty,
      soLuongNhap: qty,
      ngaySanXuat: item.ngaySanXuat || todayISO(),
      hanSuDung: item.hanSuDung || addDaysISO(1095),
      ghiChu: item.ghiChu || null,
    };
  });

  const created = await PhieuNhapSP.create({
    maPhieuNhapSP: code,
    maXuong: maXuong || 'NM-HOALAC-01',
    maNVTao: maNVTao || 'NV006',
    maNVNhan: maNVNhan || 'NV001',
    ngayNhap: ngayNhap || todayISO(),
    trangThai: 'Chờ duyệt',
    ghiChu: ghiChu || null,
    maPhieuYCXSP: maPhieuYCXSP || null,
    chiTiets,
  });
  res.status(201).json({
    success: true,
    message: `Đã lập phiếu nhập thành phẩm ${code}.`,
    data: { ...created.toObject(), chi_tiets: created.chiTiets },
  });
}));

router.put('/inbound/products/:id', asyncHandler(async (req, res) => {
  const doc = await PhieuNhapSP.findOne({ maPhieuNhapSP: req.params.id });
  if (!doc) return sendError(res, 404, `Không tìm thấy phiếu nhập SP ${req.params.id}.`);
  if (doc.trangThai === 'Hoàn thành') {
    return sendError(res, 400, 'Không thể sửa phiếu nhập thành phẩm đã hoàn thành.');
  }
  if (req.body.maXuong) doc.maXuong = req.body.maXuong;
  if (req.body.ngayNhap) doc.ngayNhap = req.body.ngayNhap;
  if (req.body.ghiChu !== undefined) doc.ghiChu = req.body.ghiChu;
  await doc.save();
  res.json({ success: true, message: 'Đã cập nhật phiếu nhập SP.', data: doc });
}));

router.delete('/inbound/products/:id', asyncHandler(async (req, res) => {
  const doc = await PhieuNhapSP.findOne({ maPhieuNhapSP: req.params.id });
  if (!doc) return sendError(res, 404, `Không tìm thấy phiếu nhập SP ${req.params.id}.`);
  if (doc.trangThai === 'Hoàn thành') {
    return sendError(res, 400, 'Không thể xóa phiếu đã hoàn thành.');
  }
  await doc.deleteOne();
  res.json({ success: true, message: `Đã xóa phiếu nhập SP ${req.params.id}.` });
}));

router.put('/inbound/products/:id/approve', asyncHandler(async (req, res) => {
  const doc = await PhieuNhapSP.findOneAndUpdate(
    { maPhieuNhapSP: req.params.id, trangThai: 'Chờ duyệt' },
    { $set: { trangThai: 'Đã duyệt' } },
    { new: true }
  ).lean();
  if (!doc) return sendError(res, 400, 'Phiếu không ở trạng thái Chờ duyệt.');
  res.json({ success: true, message: 'Đã duyệt phiếu nhập thành phẩm.', data: doc });
}));

router.put('/inbound/products/:id/reject', asyncHandler(async (req, res) => {
  const doc = await PhieuNhapSP.findOneAndUpdate(
    { maPhieuNhapSP: req.params.id, trangThai: { $in: ['Chờ duyệt', 'Đã duyệt'] } },
    { $set: { trangThai: 'Đã hủy' } },
    { new: true }
  ).lean();
  if (!doc) return sendError(res, 400, 'Không thể từ chối phiếu này.');
  res.json({ success: true, message: 'Đã từ chối phiếu nhập thành phẩm.', data: doc });
}));

router.put('/inbound/products/:id/confirm-received', asyncHandler(async (req, res) => {
  const doc = await PhieuNhapSP.findOneAndUpdate(
    { maPhieuNhapSP: req.params.id, trangThai: { $in: ['Đã duyệt', 'Chờ duyệt'] } },
    { $set: { trangThai: 'Đã nhận hàng' } },
    { new: true }
  ).lean();
  if (!doc) return sendError(res, 400, 'Không thể xác nhận đã nhận hàng cho phiếu này.');
  res.json({ success: true, message: 'Đã xác nhận tiếp nhận lô thành phẩm.', data: doc });
}));

router.put('/inbound/products/:id/complete', asyncHandler(async (req, res) => {
  const doc = await PhieuNhapSP.findOne({ maPhieuNhapSP: req.params.id });
  if (!doc) return sendError(res, 404, `Không tìm thấy phiếu nhập SP ${req.params.id}.`);
  if (doc.trangThai === 'Hoàn thành') return sendError(res, 400, 'Phiếu này đã hoàn thành trước đó.');

  const updatedChiTiets = [];
  for (const ct of doc.chiTiets) {
    const spCode = ct.maSanPham || ct.maSP;
    const sp = await SanPham.findOne({ maSanPham: spCode }).lean();
    const qty = Number(ct.soLuong || ct.soLuongNhap || 0);
    let lotCode = ct.maTonKho;
    if (!lotCode) {
      lotCode = await generateNextTonKhoCode(`LOT-${spCode}`);
    }
    const existing = await TonKho.findOne({ maTonKho: lotCode });
    if (existing) {
      existing.soLuongNhap += qty;
      existing.soLuongTonHienTai += qty;
      existing.trangThai = 'Còn hạn';
      await existing.save();
    } else {
      await TonKho.create({
        maTonKho: lotCode,
        tenTonKho: `Lô ${sp?.tenSanPham || spCode}`,
        maKho: 'KHO-HL01',
        maSP: spCode,
        maSanPham: spCode,
        ngaySanXuat: ct.ngaySanXuat || todayISO(),
        hanSuDung: ct.hanSuDung || addDaysISO(1095),
        soLuongNhap: qty,
        soLuongTonHienTai: qty,
        dungTichDonVi: 1,
        donViDoLuong: (sp?.donViTinh || 'thiết bị').toLowerCase(),
        soLuongDongGoi: 1,
        trangThaiHSD: 'Còn hạn',
        trangThaiChatLuong: 'Đạt',
        trangThai: 'Còn hạn',
        ghiChu: `Nhập từ phiếu ${doc.maPhieuNhapSP}`,
      });
    }
    updatedChiTiets.push({ ...ct.toObject(), maTonKho: lotCode });
  }

  doc.chiTiets = updatedChiTiets;
  doc.trangThai = 'Hoàn thành';
  await doc.save();

  if (doc.maPhieuYCXSP) {
    await PhieuYeuCauXuatSP.findOneAndUpdate(
      { maPhieuYCXSP: doc.maPhieuYCXSP },
      { $set: { trangThai: 'Hoàn thành' } }
    );
  }

  res.json({ success: true, message: 'Đã hoàn thành nhập kho thành phẩm & đồng bộ tồn kho MongoDB.', data: doc });
}));

// =============================================================================
// 5. OUTBOUND — RAW MATERIALS (PhieuXuatNVL)
// =============================================================================

router.get('/outbound/raw-materials/pending-requests', asyncHandler(async (_req, res) => {
  const [requests, maps] = await Promise.all([
    PhieuYeuCauNVL.find({ trangThai: { $ne: 'Hoàn thành' } }).sort({ ngayYeuCau: -1 }).lean(),
    loadLookupMaps(),
  ]);
  const data = requests.map((r) => ({
    ...r,
    nhanVien: maps.nvMap.get(r.maNhanVien) || null,
    nhan_vien: maps.nvMap.get(r.maNhanVien) || null,
    chiTiets: (r.chiTiets || []).map((c) => ({ ...c, nguyenVatLieu: maps.nvlMap.get(c.maNVL) || null })),
    chi_tiets: (r.chiTiets || []).map((c) => ({ ...c, nguyenVatLieu: maps.nvlMap.get(c.maNVL) || null })),
  }));
  res.json({ success: true, data });
}));

router.get('/outbound/raw-materials', asyncHandler(async (req, res) => {
  const { trangThai } = req.query;
  const filter = trangThai ? { trangThai } : {};
  const [list, lots, maps] = await Promise.all([
    PhieuXuatNVL.find(filter).sort({ ngayXuat: -1, maPhieuXuatNVL: -1 }).lean(),
    TonKho.find().lean(),
    loadLookupMaps(),
  ]);
  const lotMap = toMap(lots, 'maTonKho');
  const data = list.map((p) => {
    const chiTiets = hydrateReceiptChiTiets(p.chiTiets, maps, lotMap);
    return {
      ...p,
      chiTiets,
      chi_tiets: chiTiets,
      nhanVienTao: maps.nvMap.get(p.maNVTao) || null,
      nhan_vien_tao: maps.nvMap.get(p.maNVTao) || null,
      nhanVienNhan: maps.nvMap.get(p.maNVNhan) || null,
      nhan_vien_nhan: maps.nvMap.get(p.maNVNhan) || null,
    };
  });
  res.json({ success: true, data });
}));

router.post('/outbound/raw-materials', asyncHandler(async (req, res) => {
  const { maPhieuXuatNVL, maXuong, maNVTao, maNVNhan, ngayXuat, ghiChu, maPhieuYeuCauNVL } = req.body;
  const rawItems = req.body.items || req.body.chiTiets || req.body.chi_tiets || [];
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return sendError(res, 422, 'Phiếu xuất NVL phải có ít nhất 1 dòng lô hàng.');
  }
  const code = maPhieuXuatNVL?.trim() || await nextDatedCode(PhieuXuatNVL, 'maPhieuXuatNVL', 'PXNVL');
  const chiTiets = rawItems.map((i) => ({
    maTonKho: i.maTonKho,
    soLuong: Number(i.soLuong || 0),
    ghiChu: i.ghiChu || null,
  }));
  if (chiTiets.some((i) => !i.maTonKho || i.soLuong <= 0)) {
    return sendError(res, 422, 'Mỗi dòng xuất kho phải có mã lô và số lượng > 0.');
  }
  const created = await PhieuXuatNVL.create({
    maPhieuXuatNVL: code,
    maXuong: maXuong || 'Dây chuyền SMT Hòa Lạc',
    maNVTao: maNVTao || 'NV001',
    maNVNhan: maNVNhan || 'NV003',
    ngayXuat: ngayXuat || todayISO(),
    trangThai: 'Chờ duyệt',
    ghiChu: ghiChu || null,
    maPhieuYeuCauNVL: maPhieuYeuCauNVL || null,
    chiTiets,
  });
  res.status(201).json({ success: true, message: `Đã tạo phiếu xuất NVL ${code}.`, data: created });
}));

router.put('/outbound/raw-materials/:id/approve', asyncHandler(async (req, res) => {
  const doc = await PhieuXuatNVL.findOneAndUpdate(
    { maPhieuXuatNVL: req.params.id, trangThai: 'Chờ duyệt' },
    { $set: { trangThai: 'Đã duyệt' } },
    { new: true }
  ).lean();
  if (!doc) return sendError(res, 400, 'Phiếu không tồn tại hoặc không ở trạng thái Chờ duyệt.');
  res.json({ success: true, message: 'Đã duyệt phiếu xuất NVL.', data: doc });
}));

router.put('/outbound/raw-materials/:id/reject', asyncHandler(async (req, res) => {
  const doc = await PhieuXuatNVL.findOneAndUpdate(
    { maPhieuXuatNVL: req.params.id, trangThai: { $in: ['Chờ duyệt', 'Đã duyệt'] } },
    { $set: { trangThai: 'Đã hủy', ghiChu: req.body?.lyDo || 'Từ chối xuất kho' } },
    { new: true }
  ).lean();
  if (!doc) return sendError(res, 400, 'Không thể từ chối phiếu xuất NVL này.');
  res.json({ success: true, message: 'Đã từ chối phiếu xuất NVL.', data: doc });
}));

router.put('/outbound/raw-materials/:id/complete', asyncHandler(async (req, res) => {
  const doc = await PhieuXuatNVL.findOne({ maPhieuXuatNVL: req.params.id });
  if (!doc) return sendError(res, 404, `Không tìm thấy phiếu xuất NVL ${req.params.id}.`);
  if (doc.trangThai !== 'Đã duyệt') {
    return sendError(res, 400, 'Phiếu xuất phải được duyệt trước khi hoàn thành xuất kho.');
  }

  // Validate stock across all lines first
  for (const ct of doc.chiTiets) {
    const lot = await TonKho.findOne({ maTonKho: ct.maTonKho }).lean();
    if (!lot) return sendError(res, 404, `Không tìm thấy lô tồn kho ${ct.maTonKho}.`);
    if (lot.soLuongTonHienTai < ct.soLuong) {
      return sendError(res, 422, `Lô ${ct.maTonKho} chỉ còn ${lot.soLuongTonHienTai}, không đủ xuất ${ct.soLuong}.`);
    }
  }

  // Atomic conditional decrement per lot (rolls back earlier decrements if race conflict)
  const decremented = [];
  for (const ct of doc.chiTiets) {
    const updated = await TonKho.findOneAndUpdate(
      { maTonKho: ct.maTonKho, soLuongTonHienTai: { $gte: ct.soLuong } },
      { $inc: { soLuongTonHienTai: -ct.soLuong } },
      { new: true }
    );
    if (!updated) {
      for (const prev of decremented) {
        await TonKho.updateOne({ maTonKho: prev.maTonKho }, { $inc: { soLuongTonHienTai: prev.soLuong } });
        await syncTonKhoTotal(prev.maTonKho);
      }
      return sendError(res, 409, `Xung đột tồn kho tại lô ${ct.maTonKho}, vui lòng thử lại.`);
    }
    decremented.push(ct);
    await syncTonKhoTotal(ct.maTonKho);
  }

  doc.trangThai = 'Hoàn thành';
  await doc.save();

  if (doc.maPhieuYeuCauNVL) {
    await PhieuYeuCauNVL.findOneAndUpdate(
      { maPhieuYCNVL: doc.maPhieuYeuCauNVL },
      { $set: { trangThai: 'Hoàn thành' } }
    );
  }

  res.json({ success: true, message: 'Đã xuất kho NVL và trừ tồn kho MongoDB thành công.', data: doc });
}));

// =============================================================================
// 6. OUTBOUND — FINISHED PRODUCTS (PhieuXuatSP)
// =============================================================================

router.get('/outbound/products', asyncHandler(async (req, res) => {
  const { trangThai } = req.query;
  const filter = trangThai ? { trangThai } : {};
  const [list, lots, maps] = await Promise.all([
    PhieuXuatSP.find(filter).sort({ ngayXuat: -1, maPhieuXuatSP: -1 }).lean(),
    TonKho.find().lean(),
    loadLookupMaps(),
  ]);
  const lotMap = toMap(lots, 'maTonKho');
  const data = list.map((p) => {
    const chiTiets = hydrateReceiptChiTiets(p.chiTiets, maps, lotMap);
    return {
      ...p,
      chiTiets,
      chi_tiets: chiTiets,
      nhanVienTao: maps.nvMap.get(p.maNVTao) || null,
      nhan_vien_tao: maps.nvMap.get(p.maNVTao) || null,
    };
  });
  res.json({ success: true, data });
}));

router.post('/outbound/products', asyncHandler(async (req, res) => {
  const { maPhieuXuatSP, donViNhan, maNVTao, ngayXuat, ghiChu } = req.body;
  const rawItems = req.body.items || req.body.chiTiets || req.body.chi_tiets || [];
  if (!donViNhan?.trim()) return sendError(res, 422, 'Vui lòng chọn đơn vị VNPT nhận thiết bị.');
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return sendError(res, 422, 'Phiếu điều phối phải có ít nhất 1 lô thiết bị.');
  }
  const code = maPhieuXuatSP?.trim() || await nextDatedCode(PhieuXuatSP, 'maPhieuXuatSP', 'PXSP');
  const chiTiets = rawItems.map((i) => ({
    maTonKho: i.maTonKho,
    soLuong: Number(i.soLuong || 0),
    ghiChu: i.ghiChu || null,
  }));
  if (chiTiets.some((i) => !i.maTonKho || i.soLuong <= 0)) {
    return sendError(res, 422, 'Mỗi dòng xuất kho phải có mã lô và số lượng > 0.');
  }
  const created = await PhieuXuatSP.create({
    maPhieuXuatSP: code,
    donViNhan: donViNhan.trim(),
    maNVTao: maNVTao || 'NV001',
    ngayXuat: ngayXuat || todayISO(),
    trangThai: 'Chờ duyệt',
    ghiChu: ghiChu || null,
    chiTiets,
  });
  res.status(201).json({ success: true, message: `Đã lập phiếu xuất thiết bị ${code}.`, data: created });
}));

router.put('/outbound/products/:id/approve', asyncHandler(async (req, res) => {
  const doc = await PhieuXuatSP.findOneAndUpdate(
    { maPhieuXuatSP: req.params.id, trangThai: 'Chờ duyệt' },
    { $set: { trangThai: 'Đã duyệt' } },
    { new: true }
  ).lean();
  if (!doc) return sendError(res, 400, 'Phiếu không tồn tại hoặc không ở trạng thái Chờ duyệt.');
  res.json({ success: true, message: 'Đã duyệt phiếu xuất thiết bị.', data: doc });
}));

router.put('/outbound/products/:id/reject', asyncHandler(async (req, res) => {
  const doc = await PhieuXuatSP.findOneAndUpdate(
    { maPhieuXuatSP: req.params.id, trangThai: { $in: ['Chờ duyệt', 'Đã duyệt'] } },
    { $set: { trangThai: 'Đã hủy', ghiChu: req.body?.lyDo || 'Từ chối điều phối' } },
    { new: true }
  ).lean();
  if (!doc) return sendError(res, 400, 'Không thể từ chối phiếu này.');
  res.json({ success: true, message: 'Đã từ chối phiếu xuất thiết bị.', data: doc });
}));

router.put('/outbound/products/:id/complete', asyncHandler(async (req, res) => {
  const doc = await PhieuXuatSP.findOne({ maPhieuXuatSP: req.params.id });
  if (!doc) return sendError(res, 404, `Không tìm thấy phiếu xuất SP ${req.params.id}.`);
  if (doc.trangThai !== 'Đã duyệt') {
    return sendError(res, 400, 'Phiếu phải được duyệt trước khi hoàn thành điều phối.');
  }

  for (const ct of doc.chiTiets) {
    const lot = await TonKho.findOne({ maTonKho: ct.maTonKho }).lean();
    if (!lot) return sendError(res, 404, `Không tìm thấy lô tồn kho ${ct.maTonKho}.`);
    if (lot.soLuongTonHienTai < ct.soLuong) {
      return sendError(res, 422, `Lô ${ct.maTonKho} chỉ còn ${lot.soLuongTonHienTai}, không đủ xuất ${ct.soLuong}.`);
    }
  }

  const decremented = [];
  for (const ct of doc.chiTiets) {
    const updated = await TonKho.findOneAndUpdate(
      { maTonKho: ct.maTonKho, soLuongTonHienTai: { $gte: ct.soLuong } },
      { $inc: { soLuongTonHienTai: -ct.soLuong } },
      { new: true }
    );
    if (!updated) {
      for (const prev of decremented) {
        await TonKho.updateOne({ maTonKho: prev.maTonKho }, { $inc: { soLuongTonHienTai: prev.soLuong } });
        await syncTonKhoTotal(prev.maTonKho);
      }
      return sendError(res, 409, `Xung đột tồn kho tại lô ${ct.maTonKho}.`);
    }
    decremented.push(ct);
    await syncTonKhoTotal(ct.maTonKho);
  }

  doc.trangThai = 'Hoàn thành';
  await doc.save();
  res.json({ success: true, message: 'Đã hoàn thành xuất thiết bị & trừ tồn kho MongoDB.', data: doc });
}));

// =============================================================================
// 7. REPORTS & AUDIT TRAIL
// =============================================================================

router.get('/reports/summary', asyncHandler(async (_req, res) => {
  const [lots, nhapNVLs, xuatNVLs, nhapSPs, xuatSPs, maps] = await Promise.all([
    TonKho.find().lean(),
    PhieuNhapNVL.find({ trangThai: 'Hoàn thành' }).lean(),
    PhieuXuatNVL.find({ trangThai: 'Hoàn thành' }).lean(),
    PhieuNhapSP.find({ trangThai: 'Hoàn thành' }).lean(),
    PhieuXuatSP.find({ trangThai: 'Hoàn thành' }).lean(),
    loadLookupMaps(),
  ]);

  const nhapByLot = new Map();
  const xuatByLot = new Map();
  const addQty = (map, lotId, qty) => map.set(lotId, (map.get(lotId) || 0) + Number(qty || 0));

  for (const p of nhapNVLs) for (const c of p.chiTiets || []) addQty(nhapByLot, c.maTonKho, c.soLuong);
  for (const p of nhapSPs) for (const c of p.chiTiets || []) if (c.maTonKho) addQty(nhapByLot, c.maTonKho, c.soLuong);
  for (const p of xuatNVLs) for (const c of p.chiTiets || []) addQty(xuatByLot, c.maTonKho, c.soLuong);
  for (const p of xuatSPs) for (const c of p.chiTiets || []) addQty(xuatByLot, c.maTonKho, c.soLuong);

  const summary = lots.map((lot) => ({
    ...decorateTonKho(lot, maps),
    tongNhap: nhapByLot.get(lot.maTonKho) || lot.soLuongNhap || 0,
    tongXuat: xuatByLot.get(lot.maTonKho) || 0,
    tonCuoiKy: Number(lot.soLuongTonHienTai || 0),
  }));

  const totalLots = lots.length;
  const totalProductUnits = lots.filter((l) => l.maSP || l.maSanPham).reduce((s, l) => s + Number(l.soLuongTonHienTai || 0), 0);
  const totalMaterialUnits = lots.filter((l) => l.maNVL).reduce((s, l) => s + Number(l.soLuongTonHienTai || 0), 0);
  const nearExpiryCount = lots.filter((l) => l.hanSuDung && l.hanSuDung <= addDaysISO(30) && l.soLuongTonHienTai > 0).length;
  const lowStockCount = lots.filter((l) => Number(l.soLuongTonHienTai || 0) <= 500).length;

  res.json({
    success: true,
    data: {
      summary,
      totals: {
        totalLots,
        totalProductUnits,
        totalMaterialUnits,
        nearExpiryCount,
        lowStockCount,
        warehouseCount: maps.khoMap.size,
      },
    },
  });
}));

router.get('/reports/audit-trail/:maTonKho', asyncHandler(async (req, res) => {
  const { maTonKho } = req.params;
  const lot = await TonKho.findOne({ maTonKho }).lean();
  if (!lot) return sendError(res, 404, `Không tìm thấy lô tồn kho ${maTonKho}.`);

  const [nhapNVLs, nhapSPs, xuatNVLs, xuatSPs] = await Promise.all([
    PhieuNhapNVL.find({ 'chiTiets.maTonKho': maTonKho }).lean(),
    PhieuNhapSP.find({ 'chiTiets.maTonKho': maTonKho }).lean(),
    PhieuXuatNVL.find({ 'chiTiets.maTonKho': maTonKho }).lean(),
    PhieuXuatSP.find({ 'chiTiets.maTonKho': maTonKho }).lean(),
  ]);

  const events = [];
  for (const p of nhapNVLs) {
    for (const c of p.chiTiets.filter((x) => x.maTonKho === maTonKho)) {
      events.push({ type: 'NHAP_NVL', maPhieu: p.maPhieuNhapNVL, ngay: p.ngayNhap, soLuong: c.soLuong, trangThai: p.trangThai, doiTac: p.maNCC, ghiChu: p.ghiChu });
    }
  }
  for (const p of nhapSPs) {
    for (const c of p.chiTiets.filter((x) => x.maTonKho === maTonKho)) {
      events.push({ type: 'NHAP_SP', maPhieu: p.maPhieuNhapSP, ngay: p.ngayNhap, soLuong: c.soLuong, trangThai: p.trangThai, doiTac: p.maXuong, ghiChu: p.ghiChu });
    }
  }
  for (const p of xuatNVLs) {
    for (const c of p.chiTiets.filter((x) => x.maTonKho === maTonKho)) {
      events.push({ type: 'XUAT_NVL', maPhieu: p.maPhieuXuatNVL, ngay: p.ngayXuat, soLuong: -c.soLuong, trangThai: p.trangThai, doiTac: p.maXuong, ghiChu: p.ghiChu });
    }
  }
  for (const p of xuatSPs) {
    for (const c of p.chiTiets.filter((x) => x.maTonKho === maTonKho)) {
      events.push({ type: 'XUAT_SP', maPhieu: p.maPhieuXuatSP, ngay: p.ngayXuat, soLuong: -c.soLuong, trangThai: p.trangThai, doiTac: p.donViNhan, ghiChu: p.ghiChu });
    }
  }

  events.sort((a, b) => String(b.ngay).localeCompare(String(a.ngay)));
  res.json({ success: true, data: { lot, events } });
}));

export default router;
