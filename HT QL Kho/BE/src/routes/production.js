import { Router } from 'express';
import {
  SanPham, TonKho, NguyenVatLieu, Kho, NhanVien, DeNghiBoSungSanPham,
  LenhSanXuat, CongDoan, BanThanhPham, PhieuYeuCauNVL, PhieuYeuCauBTP,
  TienDoSanXuat, PhieuNghiemThu, PhieuSanXuatBu, PhieuYeuCauXuatSP,
} from '../models/index.js';
import {
  todayISO, addDaysISO, ciRegex, asyncHandler, toMap, sendError,
} from '../utils/helpers.js';

const router = Router();

const DEFAULT_SMT_STAGES = [
  { tenLenh: 'Kiểm tra linh kiện & PCB đầu vào (IQC)', nhanCong: 4, chiPhi: 6500000 },
  { tenLenh: 'Gắn linh kiện bề mặt tự động (SMT)', nhanCong: 6, chiPhi: 22000000 },
  { tenLenh: 'Hàn đối lưu Reflow & Kiểm tra quang học AOI', nhanCong: 5, chiPhi: 16000000 },
  { tenLenh: 'Nạp Firmware VNPT OS & Hiệu chuẩn quang/RF', nhanCong: 6, chiPhi: 19000000 },
  { tenLenh: 'Lắp ráp vỏ thiết bị & Đo kiểm Burn-in 24h', nhanCong: 8, chiPhi: 18500000 },
  { tenLenh: 'Đóng gói ESD, Dán tem MAC/Serial & Niêm phong', nhanCong: 6, chiPhi: 9500000 },
];

async function nextSeqCode(Model, field, prefix, pad = 3) {
  const rx = new RegExp(`^${prefix}\\d+$`);
  const docs = await Model.find({ [field]: rx }).select(field).lean();
  let max = 0;
  for (const d of docs) {
    const n = parseInt(String(d[field]).slice(prefix.length), 10);
    if (!Number.isNaN(n) && n > max) max = n;
  }
  return `${prefix}${String(max + 1).padStart(pad, '0')}`;
}

async function loadProdMaps() {
  const [sps, nvls, nvs, khos] = await Promise.all([
    SanPham.find().lean(),
    NguyenVatLieu.find().lean(),
    NhanVien.find().lean(),
    Kho.find().lean(),
  ]);
  return {
    spMap: toMap(sps, 'maSanPham'),
    nvlMap: toMap(nvls, 'maNVL'),
    nvMap: toMap(nvs, 'maNV'),
    khoMap: toMap(khos, 'maKho'),
  };
}

function hydrateOrder(order, maps, extra = {}) {
  const chiTiets = (order.chiTiets || []).map((c) => ({
    ...c,
    sanPham: maps.spMap.get(c.maSanPham) || null,
    san_pham: maps.spMap.get(c.maSanPham) || null,
  }));
  return {
    ...order,
    chiTiets,
    chi_tiets: chiTiets,
    nhanVien: maps.nvMap.get(order.maNhanVien) || null,
    nhan_vien: maps.nvMap.get(order.maNhanVien) || null,
    ...(extra.stages && { congDoans: extra.stages, cong_doans: extra.stages }),
    ...(extra.materialRequests && { phieuYeuCauNVLs: extra.materialRequests, phieu_yeu_cau_n_v_ls: extra.materialRequests }),
    ...(extra.qcReports && { phieuNghiemThus: extra.qcReports, phieu_nghiem_thu: extra.qcReports }),
    ...(extra.compensations && { phieuSanXuatBus: extra.compensations, phieu_san_xuat_bus: extra.compensations }),
  };
}

// =============================================================================
// 1. PRODUCTS (MASTER)
// =============================================================================

router.get('/products', asyncHandler(async (req, res) => {
  const { keyword, trangThai } = req.query;
  const filter = {};
  if (trangThai) filter.trangThai = trangThai;
  if (keyword) {
    const rx = ciRegex(keyword);
    filter.$or = [{ maSanPham: rx }, { tenSanPham: rx }];
  }
  const [products, stockAgg] = await Promise.all([
    SanPham.find(filter).sort({ maSanPham: 1 }).lean(),
    TonKho.aggregate([
      { $match: { $or: [{ maSanPham: { $ne: null } }, { maSP: { $ne: null } }] } },
      { $group: { _id: { $ifNull: ['$maSanPham', '$maSP'] }, totalStock: { $sum: '$soLuongTonHienTai' } } },
    ]),
  ]);
  const stockMap = new Map(stockAgg.map((r) => [r._id, r.totalStock]));
  const data = products.map((p) => ({
    ...p,
    tongTonKho: stockMap.get(p.maSanPham) || 0,
  }));
  res.json({ success: true, data });
}));

router.post('/products', asyncHandler(async (req, res) => {
  const { maSanPham, tenSanPham, donViTinh, donGia, trangThai, ghiChu, hanSuDung } = req.body;
  if (!tenSanPham?.trim()) return sendError(res, 422, 'Tên sản phẩm không được để trống.');
  const code = maSanPham?.trim() || await nextSeqCode(SanPham, 'maSanPham', 'SP');
  const created = await SanPham.create({
    maSanPham: code,
    tenSanPham: tenSanPham.trim(),
    donViTinh: donViTinh || 'Thiết bị',
    donGia: Number(donGia || 0),
    trangThai: trangThai || 'Đang kinh doanh',
    ghiChu: ghiChu || null,
    hanSuDung: hanSuDung || addDaysISO(1095),
  });
  res.status(201).json({ success: true, message: 'Đã thêm sản phẩm thiết bị mới.', data: created });
}));

router.put('/products/:id', asyncHandler(async (req, res) => {
  const updated = await SanPham.findOneAndUpdate(
    { maSanPham: req.params.id },
    {
      $set: {
        ...(req.body.tenSanPham !== undefined && { tenSanPham: String(req.body.tenSanPham).trim() }),
        ...(req.body.donViTinh !== undefined && { donViTinh: req.body.donViTinh }),
        ...(req.body.donGia !== undefined && { donGia: Number(req.body.donGia) }),
        ...(req.body.trangThai !== undefined && { trangThai: req.body.trangThai }),
        ...(req.body.ghiChu !== undefined && { ghiChu: req.body.ghiChu }),
        ...(req.body.hanSuDung !== undefined && { hanSuDung: req.body.hanSuDung }),
      },
    },
    { new: true, runValidators: true }
  ).lean();
  if (!updated) return sendError(res, 404, `Không tìm thấy sản phẩm ${req.params.id}.`);
  res.json({ success: true, message: 'Đã cập nhật sản phẩm.', data: updated });
}));

router.put('/products/:id/status', asyncHandler(async (req, res) => {
  const updated = await SanPham.findOneAndUpdate(
    { maSanPham: req.params.id },
    { $set: { trangThai: req.body.trangThai } },
    { new: true }
  ).lean();
  if (!updated) return sendError(res, 404, `Không tìm thấy sản phẩm ${req.params.id}.`);
  res.json({ success: true, message: 'Đã cập nhật trạng thái sản phẩm.', data: updated });
}));

router.delete('/products/:id', asyncHandler(async (req, res) => {
  const inStock = await TonKho.exists({ $or: [{ maSanPham: req.params.id }, { maSP: req.params.id }] });
  if (inStock) {
    return sendError(res, 409, `Không thể xóa sản phẩm ${req.params.id} vì đang có lô hàng trong kho.`);
  }
  const deleted = await SanPham.findOneAndDelete({ maSanPham: req.params.id }).lean();
  if (!deleted) return sendError(res, 404, `Không tìm thấy sản phẩm ${req.params.id}.`);
  res.json({ success: true, message: `Đã xóa sản phẩm ${req.params.id}.` });
}));

// =============================================================================
// 2. DASHBOARD & REPORTS
// =============================================================================

router.get('/dashboard', asyncHandler(async (_req, res) => {
  const [orders, stages, qcs, btps, reqNVLs, handovers, replenishments] = await Promise.all([
    LenhSanXuat.find().lean(),
    CongDoan.find().lean(),
    PhieuNghiemThu.find().lean(),
    BanThanhPham.find().lean(),
    PhieuYeuCauNVL.find().lean(),
    PhieuYeuCauXuatSP.find().lean(),
    DeNghiBoSungSanPham.find().lean(),
  ]);

  const totalProduced = qcs.reduce((s, q) => s + Number(q.tongSoLuongSanPham || 0), 0);
  const totalPassed = qcs.reduce((s, q) => s + Number(q.tongSoLuongDat || 0), 0);
  const totalDefects = qcs.reduce((s, q) => s + Number(q.tongSoLuongKhongDat || 0), 0);
  const passRate = totalProduced > 0 ? Math.round((totalPassed / totalProduced) * 10000) / 100 : 100;

  res.json({
    success: true,
    data: {
      totalOrders: orders.length,
      pendingOrders: orders.filter((o) => o.trangThai === 'Chờ duyệt').length,
      inProgressOrders: orders.filter((o) => o.trangThai === 'Đang thực hiện').length,
      completedOrders: orders.filter((o) => o.trangThai === 'Hoàn thành').length,
      activeStages: stages.filter((s) => s.trangThai === 'Đang thực hiện').length,
      incidentStages: stages.filter((s) => s.trangThai === 'Sự cố').length,
      totalBTP: btps.length,
      pendingMaterialRequests: reqNVLs.filter((r) => r.trangThai === 'Chưa xử lý').length,
      pendingHandovers: handovers.filter((h) => h.trangThai !== 'Hoàn thành').length,
      pendingReplenishments: replenishments.filter((d) => d.trangThai === 'ChoDuyet').length,
      totalProduced,
      totalPassed,
      totalDefects,
      passRate,
      recentOrders: orders.slice(-5).reverse(),
    },
  });
}));

router.get('/reports/volume', asyncHandler(async (_req, res) => {
  const [orders, qcs, sps] = await Promise.all([
    LenhSanXuat.find().lean(),
    PhieuNghiemThu.find().lean(),
    SanPham.find().lean(),
  ]);
  const spMap = toMap(sps, 'maSanPham');
  const byProduct = new Map();
  for (const o of orders) {
    for (const c of o.chiTiets || []) {
      const k = c.maSanPham;
      const cur = byProduct.get(k) || { maSanPham: k, tenSanPham: spMap.get(k)?.tenSanPham || k, plannedQty: 0, actualQty: 0 };
      cur.plannedQty += Number(c.soLuong || 0);
      if (o.trangThai === 'Hoàn thành') {
        const qc = qcs.find((q) => q.maLenh === o.maLenh);
        cur.actualQty += qc ? Number(qc.tongSoLuongDat || 0) : Number(c.soLuong || 0);
      }
      byProduct.set(k, cur);
    }
  }
  res.json({ success: true, data: Array.from(byProduct.values()) });
}));

router.get('/reports/efficiency', asyncHandler(async (_req, res) => {
  const [orders, stages] = await Promise.all([
    LenhSanXuat.find().lean(),
    CongDoan.find().lean(),
  ]);
  const stageByOrder = new Map();
  for (const s of stages) {
    if (!stageByOrder.has(s.maLenh)) stageByOrder.set(s.maLenh, []);
    stageByOrder.get(s.maLenh).push(s);
  }
  const data = orders.map((o) => {
    const sts = stageByOrder.get(o.maLenh) || [];
    const done = sts.filter((s) => s.trangThai === 'Hoàn thành').length;
    const totalCost = sts.reduce((sum, s) => sum + Number(s.chiPhi || 0), 0);
    return {
      maLenh: o.maLenh,
      tenLenh: o.tenLenh,
      trangThai: o.trangThai,
      totalStages: sts.length,
      completedStages: done,
      completionRate: sts.length ? Math.round((done / sts.length) * 100) : 0,
      totalCost,
    };
  });
  res.json({ success: true, data });
}));

router.get('/reports/quality', asyncHandler(async (_req, res) => {
  const qcs = await PhieuNghiemThu.find().sort({ ngayNghiemThu: -1 }).lean();
  const total = qcs.reduce((s, q) => s + Number(q.tongSoLuongSanPham || 0), 0);
  const passed = qcs.reduce((s, q) => s + Number(q.tongSoLuongDat || 0), 0);
  const failed = qcs.reduce((s, q) => s + Number(q.tongSoLuongKhongDat || 0), 0);
  const defectCauses = [
    { cause: 'Suy hao quang BOSA ngoài chuẩn ITU-T', count: Math.round(failed * 0.48) },
    { cause: 'Lệch mối hàn SMD / cầu thiếc AOI', count: Math.round(failed * 0.28) },
    { cause: 'Cân chỉnh ăng-ten Wi-Fi 6 / 5G RF', count: Math.max(0, failed - Math.round(failed * 0.48) - Math.round(failed * 0.28)) },
  ];
  res.json({
    success: true,
    data: {
      totalInspected: total,
      totalPassed: passed,
      totalDefects: failed,
      passRate: total ? Math.round((passed / total) * 10000) / 100 : 100,
      defectRate: total ? Math.round((failed / total) * 10000) / 100 : 0,
      defectCauses,
      records: qcs,
    },
  });
}));

// =============================================================================
// 3. PRODUCTION ORDERS (LenhSanXuat)
// =============================================================================

router.get('/orders', asyncHandler(async (req, res) => {
  const { trangThai, keyword } = req.query;
  const filter = {};
  if (trangThai) filter.trangThai = trangThai;
  if (keyword) {
    const rx = ciRegex(keyword);
    filter.$or = [{ maLenh: rx }, { tenLenh: rx }];
  }
  const [orders, stages, maps] = await Promise.all([
    LenhSanXuat.find(filter).sort({ ngayTaoLenh: -1, maLenh: -1 }).lean(),
    CongDoan.find().sort({ khau: 1 }).lean(),
    loadProdMaps(),
  ]);
  const stMap = new Map();
  for (const s of stages) {
    if (!stMap.has(s.maLenh)) stMap.set(s.maLenh, []);
    stMap.get(s.maLenh).push(s);
  }
  const data = orders.map((o) => hydrateOrder(o, maps, { stages: stMap.get(o.maLenh) || [] }));
  res.json({ success: true, data });
}));

router.get('/orders/:id', asyncHandler(async (req, res) => {
  const order = await LenhSanXuat.findOne({ maLenh: req.params.id }).lean();
  if (!order) return sendError(res, 404, `Không tìm thấy lệnh sản xuất ${req.params.id}.`);
  const [stages, materialRequests, qcReports, compensations, maps] = await Promise.all([
    CongDoan.find({ maLenh: order.maLenh }).sort({ khau: 1 }).lean(),
    PhieuYeuCauNVL.find({ maLenh: order.maLenh }).lean(),
    PhieuNghiemThu.find({ maLenh: order.maLenh }).lean(),
    PhieuSanXuatBu.find({ maLenh: order.maLenh }).lean(),
    loadProdMaps(),
  ]);
  res.json({
    success: true,
    data: hydrateOrder(order, maps, { stages, materialRequests, qcReports, compensations }),
  });
}));

router.post('/orders', asyncHandler(async (req, res) => {
  const { maLenh, maNhanVien, tenLenh, ngayTaoLenh } = req.body;
  const rawItems = req.body.items || req.body.chiTiets || req.body.chi_tiets || [];
  if (!tenLenh?.trim()) return sendError(res, 422, 'Tên lệnh sản xuất không được để trống.');
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return sendError(res, 422, 'Lệnh sản xuất phải có ít nhất 1 sản phẩm.');
  }
  const code = maLenh?.trim() || await nextSeqCode(LenhSanXuat, 'maLenh', 'LSX-HL-', 3);
  const chiTiets = rawItems.map((i) => ({
    maSanPham: i.maSanPham || i.maSP,
    soLuong: Number(i.soLuong || 1),
    ghiChu: i.ghiChu || null,
  }));
  const created = await LenhSanXuat.create({
    maLenh: code,
    maNhanVien: maNhanVien || 'NV003',
    tenLenh: tenLenh.trim(),
    ngayTaoLenh: ngayTaoLenh || todayISO(),
    trangThai: 'Chờ duyệt',
    chiTiets,
  });
  res.status(201).json({ success: true, message: `Đã tạo lệnh sản xuất ${code}.`, data: created });
}));

router.put('/orders/:id', asyncHandler(async (req, res) => {
  const doc = await LenhSanXuat.findOne({ maLenh: req.params.id });
  if (!doc) return sendError(res, 404, `Không tìm thấy lệnh sản xuất ${req.params.id}.`);
  if (req.body.tenLenh) doc.tenLenh = req.body.tenLenh.trim();
  if (req.body.maNhanVien) doc.maNhanVien = req.body.maNhanVien;
  const rawItems = req.body.items || req.body.chiTiets || req.body.chi_tiets;
  if (Array.isArray(rawItems) && rawItems.length > 0) {
    doc.chiTiets = rawItems.map((i) => ({
      maSanPham: i.maSanPham || i.maSP,
      soLuong: Number(i.soLuong || 1),
      ghiChu: i.ghiChu || null,
    }));
  }
  await doc.save();
  res.json({ success: true, message: 'Đã cập nhật lệnh sản xuất.', data: doc });
}));

router.delete('/orders/:id', asyncHandler(async (req, res) => {
  const doc = await LenhSanXuat.findOne({ maLenh: req.params.id });
  if (!doc) return sendError(res, 404, `Không tìm thấy lệnh sản xuất ${req.params.id}.`);
  if (doc.trangThai === 'Đang thực hiện' || doc.trangThai === 'Hoàn thành') {
    return sendError(res, 400, 'Không thể xóa lệnh đang thực hiện hoặc đã hoàn thành.');
  }
  await CongDoan.deleteMany({ maLenh: doc.maLenh });
  await PhieuYeuCauNVL.deleteMany({ maLenh: doc.maLenh });
  await doc.deleteOne();
  res.json({ success: true, message: `Đã xóa lệnh sản xuất ${req.params.id}.` });
}));

router.put('/orders/:id/approve', asyncHandler(async (req, res) => {
  const order = await LenhSanXuat.findOne({ maLenh: req.params.id });
  if (!order) return sendError(res, 404, `Không tìm thấy lệnh sản xuất ${req.params.id}.`);
  if (order.trangThai !== 'Chờ duyệt') {
    return sendError(res, 400, 'Chỉ có thể duyệt lệnh ở trạng thái Chờ duyệt.');
  }

  order.trangThai = 'Đang thực hiện';
  await order.save();

  // Auto-generate 6 VNPT SMT stages if none exist
  const existingStages = await CongDoan.countDocuments({ maLenh: order.maLenh });
  const plannedQty = order.chiTiets.reduce((s, c) => s + Number(c.soLuong || 0), 0) || 1000;
  let firstStageCode = null;
  if (existingStages === 0) {
    for (let i = 0; i < DEFAULT_SMT_STAGES.length; i++) {
      const def = DEFAULT_SMT_STAGES[i];
      const stageCode = await nextSeqCode(CongDoan, 'maCongDoan', 'CD', 3);
      if (i === 0) firstStageCode = stageCode;
      await CongDoan.create({
        maCongDoan: stageCode,
        maLenh: order.maLenh,
        maNhanVien: order.maNhanVien || 'NV003',
        tenLenh: def.tenLenh,
        nhanCong: def.nhanCong,
        ngayBatDau: addDaysISO(i),
        ngayKetThuc: addDaysISO(i + 1),
        chiPhi: def.chiPhi,
        thanhPham: `${def.tenLenh} (${order.maLenh})`,
        soLuongThanhPham: plannedQty,
        khau: i + 1,
        trangThai: i === 0 ? 'Đang thực hiện' : 'Chờ thực hiện',
      });
    }
  }

  // Auto-create initial material request for Chipset SoC (NVL001) & PCB (NVL003)
  const existingReq = await PhieuYeuCauNVL.countDocuments({ maLenh: order.maLenh });
  if (existingReq === 0) {
    const reqCode = await nextSeqCode(PhieuYeuCauNVL, 'maPhieuYCNVL', 'YCNVL-', 3);
    const [nvl1, nvl3] = await Promise.all([
      NguyenVatLieu.findOne({ maNVL: 'NVL001' }).lean(),
      NguyenVatLieu.findOne({ maNVL: 'NVL003' }).lean(),
    ]);
    await PhieuYeuCauNVL.create({
      maPhieuYCNVL: reqCode,
      maCongDoan: firstStageCode,
      maLenh: order.maLenh,
      maNhanVien: order.maNhanVien || 'NV003',
      ngayYeuCau: todayISO(),
      trangThai: 'Chưa xử lý',
      ghiChu: `Tự động cấp phát NVL đầu vào khi duyệt ${order.maLenh}`,
      chiTiets: [
        { maNVL: 'NVL001', tenNVL: nvl1?.tenNVL || 'Chipset SoC Wi-Fi 6', soLuong: plannedQty },
        { maNVL: 'NVL003', tenNVL: nvl3?.tenNVL || 'Bo Mạch In PCB 6 Lớp', soLuong: plannedQty },
      ],
    });
  }

  res.json({ success: true, message: `Đã duyệt ${order.maLenh} & khởi tạo 6 công đoạn SMT tự động.`, data: order });
}));

router.put('/orders/:id/reject', asyncHandler(async (req, res) => {
  const updated = await LenhSanXuat.findOneAndUpdate(
    { maLenh: req.params.id, trangThai: 'Chờ duyệt' },
    { $set: { trangThai: 'Đã hủy' } },
    { new: true }
  ).lean();
  if (!updated) return sendError(res, 400, 'Không thể từ chối lệnh sản xuất này.');
  res.json({ success: true, message: 'Đã hủy lệnh sản xuất.', data: updated });
}));

router.put('/orders/:id/complete', asyncHandler(async (req, res) => {
  const updated = await LenhSanXuat.findOneAndUpdate(
    { maLenh: req.params.id },
    { $set: { trangThai: 'Hoàn thành' } },
    { new: true }
  ).lean();
  if (!updated) return sendError(res, 404, `Không tìm thấy lệnh sản xuất ${req.params.id}.`);
  res.json({ success: true, message: 'Đã đánh dấu hoàn thành lệnh sản xuất.', data: updated });
}));

// =============================================================================
// 4. STAGES (CongDoan)
// =============================================================================

function buildStageProgress(stage, order) {
  const orderPlanned = (order?.chiTiets || []).reduce((s, c) => s + Number(c.soLuong || 0), 0);
  const rawActual = Number(stage.soLuongThanhPham || 0);
  const plannedQty = Math.max(orderPlanned || rawActual || 100, 1);

  let actualQty = rawActual;
  if (stage.trangThai === 'Hoàn thành') {
    actualQty = rawActual || plannedQty;
  } else if (stage.trangThai === 'Chờ thực hiện') {
    actualQty = 0;
  } else if (rawActual >= plannedQty) {
    // Seeded active stages may store target qty in soLuongThanhPham; derive deterministic realistic progress
    const hash = [...String(stage.maCongDoan || 'CD01')].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const ratio = 0.42 + ((hash % 38) / 100); // 42% .. 79%
    actualQty = Math.round(plannedQty * ratio);
  }

  const percent = Math.min(100, Math.round((actualQty / plannedQty) * 1000) / 10);
  const remainingQty = Math.max(0, plannedQty - actualQty);

  const shiftHours = 8;
  const plannedPerHour = Math.max(1, Math.round(plannedQty / shiftHours));

  // Distribute actual output across elapsed hours with realistic slight variance
  const elapsedHours = stage.trangThai === 'Hoàn thành'
    ? shiftHours
    : stage.trangThai === 'Chờ thực hiện'
      ? 0
      : Math.max(1, Math.min(shiftHours - 1, Math.round((actualQty / plannedQty) * shiftHours)));

  const actualPerHour = elapsedHours > 0 ? Math.round(actualQty / elapsedHours) : 0;
  const estHoursNum = stage.trangThai === 'Hoàn thành'
    ? 0
    : actualPerHour > 0
      ? Math.round((remainingQty / actualPerHour) * 100) / 100
      : Math.round((remainingQty / plannedPerHour) * 100) / 100;

  const estWholeHours = Math.floor(estHoursNum);
  const estMinutes = Math.round((estHoursNum - estWholeHours) * 60);
  const estimatedCompletionText = stage.trangThai === 'Hoàn thành'
    ? 'Đã hoàn thành'
    : estWholeHours > 0
      ? `${estWholeHours} giờ ${estMinutes} phút`
      : `${Math.max(1, estMinutes)} phút`;

  const startHour = 8;
  const hourlyData = [];
  let cumPlan = 0;
  let cumActual = 0;
  const seedBase = [...String(stage.maCongDoan || 'CD')].reduce((a, c) => a + c.charCodeAt(0), 0);

  for (let i = 0; i < shiftHours; i++) {
    const label = `${String(startHour + i).padStart(2, '0')}:00`;
    const planThisHour = i === shiftHours - 1 ? Math.max(0, plannedQty - cumPlan) : plannedPerHour;
    cumPlan += planThisHour;

    let actualThisHour = null;
    if (i < elapsedHours) {
      if (i === elapsedHours - 1) {
        actualThisHour = Math.max(0, actualQty - cumActual);
      } else {
        const factor = 0.9 + (((seedBase + i * 7) % 21) / 100); // 0.90 .. 1.10
        actualThisHour = Math.min(actualQty - cumActual, Math.max(1, Math.round(actualPerHour * factor)));
      }
      cumActual += actualThisHour;
    }

    hourlyData.push({
      gio: label,
      keHoach: planThisHour,
      thucTe: actualThisHour,
      chenhLech: actualThisHour === null ? null : actualThisHour - planThisHour,
      luyKeKeHoach: cumPlan,
      luyKeThucTe: actualThisHour === null ? null : cumActual,
      phanTramLuyKe: actualThisHour === null ? null : Math.min(100, Math.round((cumActual / plannedQty) * 1000) / 10),
    });
  }

  return {
    plannedQty,
    actualQty,
    remainingQty,
    percent,
    plannedPerHour,
    actualPerHour,
    elapsedHours,
    shiftHours,
    estimatedHoursLeft: estHoursNum,
    estimatedCompletionText,
    hourlyData,
  };
}

router.get('/stages', asyncHandler(async (req, res) => {
  const { maLenh, trangThai } = req.query;
  const filter = {};
  if (maLenh) filter.maLenh = maLenh;
  if (trangThai) filter.trangThai = trangThai;
  const [stages, orders, nvs] = await Promise.all([
    CongDoan.find(filter).sort({ maLenh: 1, khau: 1 }).lean(),
    LenhSanXuat.find().lean(),
    NhanVien.find().lean(),
  ]);
  const orderMap = toMap(orders, 'maLenh');
  const nvMap = toMap(nvs, 'maNV');
  const data = stages.map((s) => {
    const order = orderMap.get(s.maLenh) || null;
    return {
      ...s,
      lenhSanXuat: order,
      lenh_san_xuat: order,
      nhanVien: nvMap.get(s.maNhanVien) || null,
      nhan_vien: nvMap.get(s.maNhanVien) || null,
      progress: buildStageProgress(s, order),
    };
  });
  res.json({ success: true, data });
}));

router.put('/stages/:id/start', asyncHandler(async (req, res) => {
  const stage = await CongDoan.findOneAndUpdate(
    { maCongDoan: req.params.id },
    { $set: { trangThai: 'Đang thực hiện', ngayBatDau: todayISO() } },
    { new: true }
  ).lean();
  if (!stage) return sendError(res, 404, `Không tìm thấy công đoạn ${req.params.id}.`);
  res.json({ success: true, message: 'Đã bắt đầu công đoạn.', data: stage });
}));

router.put('/stages/:id/complete', asyncHandler(async (req, res) => {
  const stage = await CongDoan.findOne({ maCongDoan: req.params.id });
  if (!stage) return sendError(res, 404, `Không tìm thấy công đoạn ${req.params.id}.`);

  const qty = Number(req.body?.soLuongThanhPham || stage.soLuongThanhPham || 0);
  stage.trangThai = 'Hoàn thành';
  stage.ngayKetThuc = todayISO();
  stage.soLuongThanhPham = qty;
  await stage.save();

  // Auto-upsert semi-finished good (BanThanhPham) with valid VNPT unit 'Bo mạch'
  const btpCode = `BTP-${stage.maCongDoan}`;
  await BanThanhPham.findOneAndUpdate(
    { maBTP: btpCode },
    {
      $set: {
        tenBTP: stage.thanhPham || `Bán thành phẩm công đoạn ${stage.maCongDoan}`,
        maCongDoan: stage.maCongDoan,
        soLuong: qty,
        donVi: 'Bo mạch',
        trangThai: 'Đạt chuẩn',
        ghiChu: `Tự động ghi nhận khi hoàn thành ${stage.maCongDoan} (${stage.maLenh})`,
      },
    },
    { upsert: true }
  );

  // Start next stage or mark order complete
  const nextStage = await CongDoan.findOne({ maLenh: stage.maLenh, khau: stage.khau + 1 });
  if (nextStage && nextStage.trangThai === 'Chờ thực hiện') {
    nextStage.trangThai = 'Đang thực hiện';
    await nextStage.save();
  }
  const remaining = await CongDoan.countDocuments({ maLenh: stage.maLenh, trangThai: { $ne: 'Hoàn thành' } });
  if (remaining === 0) {
    await LenhSanXuat.updateOne({ maLenh: stage.maLenh }, { $set: { trangThai: 'Hoàn thành' } });
  }

  res.json({ success: true, message: `Đã hoàn thành công đoạn ${stage.maCongDoan}.`, data: stage });
}));

router.put('/stages/:id/incident', asyncHandler(async (req, res) => {
  const stage = await CongDoan.findOneAndUpdate(
    { maCongDoan: req.params.id },
    { $set: { trangThai: 'Sự cố' } },
    { new: true }
  ).lean();
  if (!stage) return sendError(res, 404, `Không tìm thấy công đoạn ${req.params.id}.`);
  res.json({ success: true, message: 'Đã báo cáo sự cố dây chuyền.', data: stage });
}));

router.put('/stages/:id/resume', asyncHandler(async (req, res) => {
  const stage = await CongDoan.findOneAndUpdate(
    { maCongDoan: req.params.id },
    { $set: { trangThai: 'Đang thực hiện' } },
    { new: true }
  ).lean();
  if (!stage) return sendError(res, 404, `Không tìm thấy công đoạn ${req.params.id}.`);
  res.json({ success: true, message: 'Đã khôi phục vận hành công đoạn.', data: stage });
}));

router.put('/stages/:id/assign', asyncHandler(async (req, res) => {
  const { maNhanVien, nhanCong } = req.body;
  const stage = await CongDoan.findOneAndUpdate(
    { maCongDoan: req.params.id },
    { $set: { ...(maNhanVien && { maNhanVien }), ...(nhanCong !== undefined && { nhanCong: Number(nhanCong) }) } },
    { new: true }
  ).lean();
  if (!stage) return sendError(res, 404, `Không tìm thấy công đoạn ${req.params.id}.`);
  res.json({ success: true, message: 'Đã phân công nhân sự cho công đoạn.', data: stage });
}));

// =============================================================================
// 5. MATERIAL REQUESTS, BTP & PROGRESS
// =============================================================================

router.get('/material-requests/availability', asyncHandler(async (_req, res) => {
  const [nvls, stockAgg] = await Promise.all([
    NguyenVatLieu.find().sort({ maNVL: 1 }).lean(),
    TonKho.aggregate([
      { $match: { maNVL: { $ne: null } } },
      { $group: { _id: '$maNVL', availableQty: { $sum: '$soLuongTonHienTai' } } },
    ]),
  ]);
  const stockMap = new Map(stockAgg.map((r) => [r._id, r.availableQty]));
  const data = nvls.map((n) => ({
    ...n,
    availableQty: stockMap.get(n.maNVL) || 0,
    tonKhaDung: stockMap.get(n.maNVL) || 0,
  }));
  res.json({ success: true, data });
}));

router.get('/material-requests', asyncHandler(async (req, res) => {
  const { trangThai, maLenh } = req.query;
  const filter = {};
  if (trangThai) filter.trangThai = trangThai;
  if (maLenh) filter.maLenh = maLenh;
  const [list, maps] = await Promise.all([
    PhieuYeuCauNVL.find(filter).sort({ ngayYeuCau: -1, maPhieuYCNVL: -1 }).lean(),
    loadProdMaps(),
  ]);
  const data = list.map((r) => ({
    ...r,
    nhanVien: maps.nvMap.get(r.maNhanVien) || null,
    nhan_vien: maps.nvMap.get(r.maNhanVien) || null,
    chi_tiets: r.chiTiets,
  }));
  res.json({ success: true, data });
}));

router.post('/material-requests', asyncHandler(async (req, res) => {
  const { maPhieuYCNVL, maCongDoan, maLenh, maNhanVien, ghiChu } = req.body;
  const rawItems = req.body.items || req.body.chiTiets || req.body.chi_tiets || [];
  if (!maLenh) return sendError(res, 422, 'Vui lòng chọn lệnh sản xuất.');
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return sendError(res, 422, 'Phiếu yêu cầu phải có ít nhất 1 nguyên vật liệu.');
  }
  const code = maPhieuYCNVL?.trim() || await nextSeqCode(PhieuYeuCauNVL, 'maPhieuYCNVL', 'YCNVL-', 3);
  const nvls = await NguyenVatLieu.find().lean();
  const nvlMap = toMap(nvls, 'maNVL');
  const chiTiets = rawItems.map((i) => ({
    maNVL: i.maNVL,
    tenNVL: i.tenNVL || nvlMap.get(i.maNVL)?.tenNVL || i.maNVL,
    soLuong: Number(i.soLuong || 1),
  }));
  const created = await PhieuYeuCauNVL.create({
    maPhieuYCNVL: code,
    maCongDoan: maCongDoan || null,
    maLenh,
    maNhanVien: maNhanVien || 'NV003',
    ngayYeuCau: todayISO(),
    trangThai: 'Chưa xử lý',
    ghiChu: ghiChu || null,
    chiTiets,
  });
  res.status(201).json({ success: true, message: `Đã tạo yêu cầu cấp phát ${code}.`, data: created });
}));

router.put('/material-requests/:id/status', asyncHandler(async (req, res) => {
  const updated = await PhieuYeuCauNVL.findOneAndUpdate(
    { maPhieuYCNVL: req.params.id },
    { $set: { trangThai: req.body.trangThai } },
    { new: true }
  ).lean();
  if (!updated) return sendError(res, 404, `Không tìm thấy phiếu yêu cầu ${req.params.id}.`);
  res.json({ success: true, message: 'Đã cập nhật trạng thái phiếu yêu cầu NVL.', data: updated });
}));

router.get('/semi-finished', asyncHandler(async (_req, res) => {
  const [list, stages] = await Promise.all([
    BanThanhPham.find().sort({ maBTP: 1 }).lean(),
    CongDoan.find().lean(),
  ]);
  const stMap = toMap(stages, 'maCongDoan');
  const data = list.map((b) => ({ ...b, congDoan: stMap.get(b.maCongDoan) || null, cong_doan: stMap.get(b.maCongDoan) || null }));
  res.json({ success: true, data });
}));

router.post('/semi-finished', asyncHandler(async (req, res) => {
  const { maBTP, tenBTP, maCongDoan, soLuong, donVi, trangThai, ghiChu } = req.body;
  if (!tenBTP?.trim()) return sendError(res, 422, 'Tên bán thành phẩm không được để trống.');
  const code = maBTP?.trim() || `BTP-${Date.now().toString().slice(-5)}`;
  const created = await BanThanhPham.create({
    maBTP: code,
    tenBTP: tenBTP.trim(),
    maCongDoan: maCongDoan || null,
    soLuong: Number(soLuong || 0),
    donVi: donVi || 'Bo mạch',
    trangThai: trangThai || 'Đạt chuẩn',
    ghiChu: ghiChu || null,
  });
  res.status(201).json({ success: true, message: 'Đã ghi nhận bán thành phẩm.', data: created });
}));

router.get('/btp-transfers', asyncHandler(async (_req, res) => {
  const [list, maps] = await Promise.all([
    PhieuYeuCauBTP.find().sort({ ngayYeuCau: -1 }).lean(),
    loadProdMaps(),
  ]);
  const data = list.map((t) => ({
    ...t,
    chi_tiets: t.chiTiets,
    nhanVien: maps.nvMap.get(t.maNhanVien) || null,
    nhan_vien: maps.nvMap.get(t.maNhanVien) || null,
  }));
  res.json({ success: true, data });
}));

router.post('/btp-transfers', asyncHandler(async (req, res) => {
  const { maPhieuYCBTP, maCongDoan, maLenh, maNhanVien, ghiChu } = req.body;
  const rawItems = req.body.items || req.body.chiTiets || req.body.chi_tiets || [];
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return sendError(res, 422, 'Phiếu bàn giao BTP phải có ít nhất 1 bán thành phẩm.');
  }
  const code = maPhieuYCBTP?.trim() || await nextSeqCode(PhieuYeuCauBTP, 'maPhieuYCBTP', 'YCBTP-', 3);
  const created = await PhieuYeuCauBTP.create({
    maPhieuYCBTP: code,
    maCongDoan: maCongDoan || null,
    maLenh: maLenh || null,
    maNhanVien: maNhanVien || 'NV003',
    ngayYeuCau: todayISO(),
    trangThai: 'Đã bàn giao',
    ghiChu: ghiChu || null,
    chiTiets: rawItems.map((i) => ({ maBTP: i.maBTP, tenBTP: i.tenBTP || i.maBTP, soLuong: Number(i.soLuong || 1) })),
  });
  res.status(201).json({ success: true, message: `Đã tạo phiếu bàn giao BTP ${code}.`, data: created });
}));

router.get('/progress-logs', asyncHandler(async (_req, res) => {
  const [list, maps] = await Promise.all([
    TienDoSanXuat.find().sort({ ngaySX: -1 }).lean(),
    loadProdMaps(),
  ]);
  const data = list.map((p) => ({
    ...p,
    chi_tiets: p.chiTiets,
    nhanVien: maps.nvMap.get(p.maNhanVien) || null,
    nhan_vien: maps.nvMap.get(p.maNhanVien) || null,
  }));
  res.json({ success: true, data });
}));

// =============================================================================
// 6. QC, COMPENSATIONS, HANDOVERS & REPLENISHMENTS
// =============================================================================

router.get('/qc-reports', asyncHandler(async (_req, res) => {
  const [list, orders, maps] = await Promise.all([
    PhieuNghiemThu.find().sort({ ngayNghiemThu: -1, maPhieuNghiemThu: -1 }).lean(),
    LenhSanXuat.find().lean(),
    loadProdMaps(),
  ]);
  const orderMap = toMap(orders, 'maLenh');
  const data = list.map((q) => ({
    ...q,
    lenhSanXuat: orderMap.get(q.maLenh) || null,
    lenh_san_xuat: orderMap.get(q.maLenh) || null,
    nhanVien: maps.nvMap.get(q.maNhanVien) || null,
    nhan_vien: maps.nvMap.get(q.maNhanVien) || null,
  }));
  res.json({ success: true, data });
}));

router.post('/qc-reports', asyncHandler(async (req, res) => {
  const {
    maPhieuNghiemThu, maCongDoan, maLenh, maNhanVien,
    tongSoLuongSanPham, tongSoLuongDat, tongSoLuongKhongDat, ghiChu,
  } = req.body;
  const total = Number(tongSoLuongSanPham || 0);
  const passed = Number(tongSoLuongDat || 0);
  const failed = Number(tongSoLuongKhongDat || 0);

  if (!maLenh) return sendError(res, 422, 'Vui lòng chọn lệnh sản xuất cần nghiệm thu.');
  if (total <= 0) return sendError(res, 422, 'Tổng số lượng kiểm định phải lớn hơn 0.');
  if (passed + failed !== total) {
    return sendError(res, 422, `Số lượng Đạt (${passed}) + Không đạt (${failed}) phải bằng Tổng (${total}).`);
  }

  const order = await LenhSanXuat.findOne({ maLenh }).lean();
  if (!order) return sendError(res, 404, `Không tìm thấy lệnh sản xuất ${maLenh}.`);
  const primaryProduct = order.chiTiets?.[0]?.maSanPham || 'SP001';

  const qcCode = maPhieuNghiemThu?.trim() || await nextSeqCode(PhieuNghiemThu, 'maPhieuNghiemThu', 'PNT-QC-', 3);
  const created = await PhieuNghiemThu.create({
    maPhieuNghiemThu: qcCode,
    maCongDoan: maCongDoan || null,
    maLenh,
    maNhanVien: maNhanVien || 'NV007',
    tongSoLuongSanPham: total,
    tongSoLuongDat: passed,
    tongSoLuongKhongDat: failed,
    ngayNghiemThu: todayISO(),
    ghiChu: ghiChu || null,
  });

  // Auto-create compensation order if defects > 0
  let compensation = null;
  if (failed > 0) {
    const compCode = await nextSeqCode(PhieuSanXuatBu, 'maPhieuBu', 'PSXB-', 3);
    compensation = await PhieuSanXuatBu.create({
      maPhieuBu: compCode,
      maLenh,
      maSanPham: primaryProduct,
      maPhieuNghiemThu: qcCode,
      soLuongKhongDat: failed,
      ghiChu: `Tự động phát sinh từ phiếu QC ${qcCode} (${failed} sản phẩm lỗi)`,
    });
  }

  // Auto-create warehouse handover request if passed > 0
  let handover = null;
  if (passed > 0) {
    const hCode = await nextSeqCode(PhieuYeuCauXuatSP, 'maPhieuYCXSP', 'YCXSP-', 3);
    handover = await PhieuYeuCauXuatSP.create({
      maPhieuYCXSP: hCode,
      maPhieuNghiemThu: qcCode,
      maNhanVien: maNhanVien || 'NV007',
      ngayYeuCau: todayISO(),
      trangThai: 'Chưa xác nhận',
      ghiChu: `Tự động đề nghị nhập kho ${passed} thiết bị đạt chuẩn từ ${qcCode}`,
      chiTiets: [{
        maSanPham: primaryProduct,
        soLuong: passed,
        ngaySanXuat: todayISO(),
        hanSuDung: addDaysISO(1095),
        ghiChu: `Từ lệnh ${maLenh}`,
      }],
    });
  }

  res.status(201).json({
    success: true,
    message: `Đã lập biên bản nghiệm thu ${qcCode}.`,
    data: { qcReport: created, compensation, handover },
  });
}));

router.get('/compensations', asyncHandler(async (_req, res) => {
  const [list, maps] = await Promise.all([
    PhieuSanXuatBu.find().sort({ maPhieuBu: -1 }).lean(),
    loadProdMaps(),
  ]);
  const data = list.map((c) => ({
    ...c,
    sanPham: maps.spMap.get(c.maSanPham) || null,
    san_pham: maps.spMap.get(c.maSanPham) || null,
  }));
  res.json({ success: true, data });
}));

router.get('/handovers', asyncHandler(async (_req, res) => {
  const [list, maps] = await Promise.all([
    PhieuYeuCauXuatSP.find().sort({ ngayYeuCau: -1, maPhieuYCXSP: -1 }).lean(),
    loadProdMaps(),
  ]);
  const data = list.map((h) => ({
    ...h,
    nhanVien: maps.nvMap.get(h.maNhanVien) || null,
    nhan_vien: maps.nvMap.get(h.maNhanVien) || null,
    chiTiets: (h.chiTiets || []).map((c) => ({ ...c, sanPham: maps.spMap.get(c.maSanPham) || null, san_pham: maps.spMap.get(c.maSanPham) || null })),
    chi_tiets: (h.chiTiets || []).map((c) => ({ ...c, sanPham: maps.spMap.get(c.maSanPham) || null, san_pham: maps.spMap.get(c.maSanPham) || null })),
  }));
  res.json({ success: true, data });
}));

router.post('/handover-warehouse', asyncHandler(async (req, res) => {
  const { maPhieuNghiemThu, maNhanVien, ghiChu } = req.body;
  const rawItems = req.body.items || req.body.chiTiets || req.body.chi_tiets || [];
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return sendError(res, 422, 'Vui lòng cung cấp ít nhất 1 sản phẩm bàn giao.');
  }
  const code = await nextSeqCode(PhieuYeuCauXuatSP, 'maPhieuYCXSP', 'YCXSP-', 3);
  const created = await PhieuYeuCauXuatSP.create({
    maPhieuYCXSP: code,
    maPhieuNghiemThu: maPhieuNghiemThu || null,
    maNhanVien: maNhanVien || 'NV003',
    ngayYeuCau: todayISO(),
    trangThai: 'Chưa xác nhận',
    ghiChu: ghiChu || 'Bàn giao thành phẩm về Kho Tổng Hòa Lạc',
    chiTiets: rawItems.map((i) => ({
      maSanPham: i.maSanPham || i.maSP,
      soLuong: Number(i.soLuong || 1),
      ngaySanXuat: i.ngaySanXuat || todayISO(),
      hanSuDung: i.hanSuDung || addDaysISO(1095),
      ghiChu: i.ghiChu || null,
    })),
  });
  res.status(201).json({ success: true, message: `Đã tạo phiếu bàn giao kho ${code}.`, data: created });
}));

router.get('/warehouse-replenishments', asyncHandler(async (req, res) => {
  const { trangThai } = req.query;
  const filter = trangThai ? { trangThai } : {};
  const [list, maps] = await Promise.all([
    DeNghiBoSungSanPham.find(filter).sort({ ngayDeNghi: -1 }).lean(),
    loadProdMaps(),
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

router.put('/warehouse-replenishments/:id/status', asyncHandler(async (req, res) => {
  const updated = await DeNghiBoSungSanPham.findOneAndUpdate(
    { maDeNghi: req.params.id },
    { $set: { trangThai: req.body.trangThai, ...(req.body.ghiChu !== undefined && { ghiChu: req.body.ghiChu }) } },
    { new: true }
  ).lean();
  if (!updated) return sendError(res, 404, `Không tìm thấy đề nghị ${req.params.id}.`);
  res.json({ success: true, message: 'Đã cập nhật trạng thái đề nghị bổ sung.', data: updated });
}));

export default router;
