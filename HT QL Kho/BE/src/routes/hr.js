import { Router } from 'express';
import bcrypt from 'bcryptjs';
import {
  PhongBan, ChucVu, NhanVien, HopDong, BangCong, BangLuong, TaiKhoan,
  PhieuNhapNVL, PhieuNhapSP, PhieuXuatNVL, PhieuXuatSP, LenhSanXuat,
} from '../models/index.js';
import {
  todayISO, addDaysISO, monthSortKey, ciRegex, asyncHandler, toMap, sendError,
} from '../utils/helpers.js';

const router = Router();

function getActor(req) {
  return {
    role: req.headers['x-user-role'] || 'QuanLyNhanSu',
    phone: req.headers['x-user-phone'] || '',
    name: req.headers['x-user-name'] || 'Quản lý nhân sự',
  };
}

async function loadHRMaps() {
  const [pbs, cvs, nvs, hds, tks] = await Promise.all([
    PhongBan.find().lean(),
    ChucVu.find().lean(),
    NhanVien.find().lean(),
    HopDong.find().lean(),
    TaiKhoan.find().select('-matKhau').lean(),
  ]);
  const activeContractByNV = new Map();
  for (const hd of hds) {
    if (hd.trangThai === 'Hiệu lực') activeContractByNV.set(hd.maNV, hd);
  }
  return {
    pbMap: toMap(pbs, 'maPhongBan'),
    cvMap: toMap(cvs, 'maChucVu'),
    nvMap: toMap(nvs, 'maNV'),
    tkByNV: toMap(tks, 'maNV'),
    activeContractByNV,
  };
}

function hydrateEmployee(nv, maps) {
  const pb = maps.pbMap.get(nv.maPhongBan) || null;
  const cv = maps.cvMap.get(nv.maChucVu) || null;
  const hd = maps.activeContractByNV.get(nv.maNV) || null;
  const tk = maps.tkByNV.get(nv.maNV) || null;
  return {
    ...nv,
    phongBan: pb,
    phong_ban: pb,
    chucVu: cv,
    chuc_vu: cv,
    hopDongHienTai: hd,
    hop_dong_hien_tai: hd,
    taiKhoan: tk,
    tai_khoan: tk,
  };
}

async function nextSeqCode(Model, field, prefix, pad = 3) {
  const docs = await Model.find({ [field]: new RegExp(`^${prefix}\\d+$`) }).select(field).lean();
  let max = 0;
  for (const d of docs) {
    const n = parseInt(String(d[field]).slice(prefix.length), 10);
    if (!Number.isNaN(n) && n > max) max = n;
  }
  return `${prefix}${String(max + 1).padStart(pad, '0')}`;
}

function ymFromMonth(thang = '12/2026') {
  const [m, y] = String(thang).split('/');
  return `${y || '2026'}${String(m || '12').padStart(2, '0')}`;
}

// =============================================================================
// 0. DASHBOARD & REPORTS
// =============================================================================

router.get('/dashboard', asyncHandler(async (_req, res) => {
  const [nvs, pbs, cvs, hds, bcs, bls] = await Promise.all([
    NhanVien.find().lean(),
    PhongBan.find().lean(),
    ChucVu.find().lean(),
    HopDong.find().lean(),
    BangCong.find().lean(),
    BangLuong.find().lean(),
  ]);
  const pbMap = toMap(pbs, 'maPhongBan');

  const soonLimit = addDaysISO(30);
  const expiringContracts = hds.filter(
    (h) => h.trangThai === 'Hiệu lực' && h.ngayHetHan && h.ngayHetHan <= soonLimit
  );

  // Sort months chronologically (fixes "01/2027" < "12/2026" string bug!)
  const distinctMonths = [...new Set(bls.map((b) => b.thang))].sort((a, b) => monthSortKey(b) - monthSortKey(a));
  const latestMonth = distinctMonths[0] || '12/2026';
  const latestPayrolls = bls.filter((b) => b.thang === latestMonth);
  const latestPayrollTotal = latestPayrolls.reduce((s, b) => s + Number(b.tongThucNhan || 0), 0);

  const byDeptMap = new Map();
  for (const pb of pbs) {
    byDeptMap.set(pb.maPhongBan, {
      maPhongBan: pb.maPhongBan,
      tenPhongBan: pb.tenPhongBan,
      count: 0,
      soLuong: 0,
    });
  }
  for (const nv of nvs) {
    const key = nv.maPhongBan || 'KHAC';
    const cur = byDeptMap.get(key) || {
      maPhongBan: key,
      tenPhongBan: pbMap.get(key)?.tenPhongBan || 'Khác',
      count: 0,
      soLuong: 0,
    };
    cur.count += 1;
    cur.soLuong += 1;
    byDeptMap.set(key, cur);
  }

  const payrollByMonth = [...distinctMonths]
    .sort((a, b) => monthSortKey(a) - monthSortKey(b))
    .map((thang) => {
      const rows = bls.filter((b) => b.thang === thang);
      return {
        thang,
        total: rows.reduce((s, r) => s + Number(r.tongThucNhan || 0), 0),
        headcount: rows.length,
        lockedCount: rows.filter((r) => r.trangThai === 'DaKhoa').length,
      };
    });

  const activeCount = nvs.filter((n) => n.trangThai === 'Đang làm việc').length;
  const resignedCount = nvs.filter((n) => n.trangThai !== 'Đang làm việc').length;
  const isLatestLocked = latestPayrolls.length > 0 && latestPayrolls.every((b) => b.trangThai === 'DaKhoa');
  const cvMap = toMap(cvs, 'maChucVu');
  const recentEmployees = [...nvs]
    .sort((a, b) => String(b.ngayVaoLam || '').localeCompare(String(a.ngayVaoLam || '')))
    .slice(0, 6)
    .map((nv) => ({
      ...nv,
      phongBan: pbMap.get(nv.maPhongBan) || null,
      phong_ban: pbMap.get(nv.maPhongBan) || null,
      chucVu: cvMap.get(nv.maChucVu) || null,
      chuc_vu: cvMap.get(nv.maChucVu) || null,
    }));

  res.json({
    success: true,
    data: {
      // Exact keys expected by HRDashboard.jsx
      tongNhanVien: activeCount,
      tongNghiViec: resignedCount,
      tongPhongBan: pbs.length,
      tongChucVu: cvs.length,
      tongHopDongHieuLuc: hds.filter((h) => h.trangThai === 'Hiệu lực').length,
      kyLuongGanNhat: latestMonth,
      quyLuongThangGanNhat: latestPayrollTotal,
      trangThaiKhoaKyLuong: isLatestLocked,
      coCauPhongBan: Array.from(byDeptMap.values()),
      nhanVienMoi: recentEmployees,

      // English aliases for API consumers
      totalEmployees: nvs.length,
      activeEmployees: activeCount,
      totalDepartments: pbs.length,
      totalPositions: cvs.length,
      activeContracts: hds.filter((h) => h.trangThai === 'Hiệu lực').length,
      expiringContractsCount: expiringContracts.length,
      expiringContracts,
      openTimesheets: bcs.filter((b) => b.trangThai === 'Mở').length,
      latestMonth,
      latestPayrollTotal,
      departmentDistribution: Array.from(byDeptMap.values()),
      payrollByMonth,
    },
  });
}));

router.get('/reports/staff', asyncHandler(async (_req, res) => {
  const [nvs, pbs, hds] = await Promise.all([
    NhanVien.find().sort({ maNV: 1 }).lean(),
    PhongBan.find().sort({ maPhongBan: 1 }).lean(),
    HopDong.find({ trangThai: 'Hiệu lực' }).lean(),
  ]);

  const countBy = (arr, fn) => {
    const map = new Map();
    for (const item of arr) {
      const k = fn(item) || 'Khác';
      map.set(k, (map.get(k) || 0) + 1);
    }
    return map;
  };

  const gioiTinh = Array.from(countBy(nvs, (x) => x.gioiTinh || 'Nam').entries())
    .map(([k, soLuong]) => ({ gioiTinh: k, soLuong }));

  const trinhDo = Array.from(countBy(nvs, (x) => x.trinhDo || 'Đại học').entries())
    .map(([k, soLuong]) => ({ trinhDo: k, soLuong }));

  const loaiHopDong = Array.from(countBy(hds, (x) => x.loaiHopDong || 'Không xác định').entries())
    .map(([k, soLuong]) => ({ loaiHopDong: k, soLuong }));

  const phongBan = pbs.map((pb) => {
    const staff = nvs.filter((n) => n.maPhongBan === pb.maPhongBan);
    return {
      maPhongBan: pb.maPhongBan,
      tenPhongBan: pb.tenPhongBan,
      dang_lam_viec: staff.filter((s) => s.trangThai === 'Đang làm việc').length,
      da_nghi_viec: staff.filter((s) => s.trangThai !== 'Đang làm việc').length,
    };
  });

  res.json({
    success: true,
    data: {
      gioiTinh,
      trinhDo,
      loaiHopDong,
      phongBan,
    },
  });
}));

router.get('/reports/payroll', asyncHandler(async (req, res) => {
  const { thang } = req.query;
  const filter = thang ? { thang } : {};
  const [bls, pbs, maps] = await Promise.all([
    BangLuong.find(filter).lean(),
    PhongBan.find().sort({ maPhongBan: 1 }).lean(),
    loadHRMaps(),
  ]);

  const months = [...new Set(bls.map((b) => b.thang))].sort((a, b) => monthSortKey(b) - monthSortKey(a));
  const theoKy = months.map((m) => {
    const rows = bls.filter((b) => b.thang === m);
    const allLocked = rows.length > 0 && rows.every((r) => r.trangThai === 'DaKhoa');
    return {
      thang: m,
      tongNhanVien: rows.length,
      tongLuongCoBan: rows.reduce((s, r) => s + Number(r.luongCoBan || 0), 0),
      tongPhuCap: rows.reduce((s, r) => s + Number(r.phuCap || 0), 0),
      tongTangCa: rows.reduce((s, r) => s + Number(r.luongTangCa || 0), 0),
      tongKhauTru: rows.reduce((s, r) => s + Number(r.khauTru || 0), 0),
      tongThucNhan: rows.reduce((s, r) => s + Number(r.tongThucNhan || 0), 0),
      trangThai: allLocked ? 'DaKhoa' : 'TamTinh',
    };
  });

  const kyBaoCao = thang || months[0] || '12/2026';
  const periodRows = bls.filter((b) => b.thang === kyBaoCao);
  const theoPhongBan = pbs.map((pb) => {
    const rows = periodRows.filter((b) => maps.nvMap.get(b.maNV)?.maPhongBan === pb.maPhongBan);
    return {
      maPhongBan: pb.maPhongBan,
      tenPhongBan: pb.tenPhongBan,
      soNhanSu: rows.length,
      tongChiPhi: rows.reduce((s, r) => s + Number(r.tongThucNhan || 0), 0),
    };
  }).filter((d) => d.soNhanSu > 0);

  const totalGross = bls.reduce((s, b) => s + Number(b.luongCoBan || 0) + Number(b.phuCap || 0) + Number(b.luongTangCa || 0), 0);
  const totalDeduction = bls.reduce((s, b) => s + Number(b.khauTru || 0), 0);
  const totalNet = bls.reduce((s, b) => s + Number(b.tongThucNhan || 0), 0);

  res.json({
    success: true,
    data: {
      kyBaoCao,
      theoKy,
      theoPhongBan,
      totalGross,
      totalDeduction,
      totalNet,
      records: bls.map((b) => {
        const nv = maps.nvMap.get(b.maNV);
        const hnv = nv ? hydrateEmployee(nv, maps) : null;
        return { ...b, nhanVien: hnv, nhan_vien: hnv };
      }),
    },
  });
}));

// =============================================================================
// 1. EMPLOYEES (HR-FR01 -> HR-FR04, HR-BR06)
// =============================================================================

router.get('/employees', asyncHandler(async (req, res) => {
  const { keyword, maPhongBan, maChucVu, trangThai } = req.query;
  const filter = {};
  if (maPhongBan) filter.maPhongBan = maPhongBan;
  if (maChucVu) filter.maChucVu = maChucVu;
  if (trangThai) filter.trangThai = trangThai;
  if (keyword) {
    const rx = ciRegex(keyword);
    filter.$or = [{ maNV: rx }, { hoTen: rx }, { soDienThoai: rx }, { email: rx }];
  }
  const [list, maps] = await Promise.all([
    NhanVien.find(filter).sort({ maNV: 1 }).lean(),
    loadHRMaps(),
  ]);
  res.json({ success: true, data: list.map((nv) => hydrateEmployee(nv, maps)) });
}));

router.get('/employees/:id', asyncHandler(async (req, res) => {
  const nv = await NhanVien.findOne({ maNV: req.params.id }).lean();
  if (!nv) return sendError(res, 404, `Không tìm thấy nhân viên ${req.params.id}.`);
  const [maps, contracts, timesheets, payrolls] = await Promise.all([
    loadHRMaps(),
    HopDong.find({ maNV: nv.maNV }).sort({ ngayHieuLuc: -1 }).lean(),
    BangCong.find({ maNV: nv.maNV }).lean(),
    BangLuong.find({ maNV: nv.maNV }).lean(),
  ]);
  timesheets.sort((a, b) => monthSortKey(b.thang) - monthSortKey(a.thang));
  payrolls.sort((a, b) => monthSortKey(b.thang) - monthSortKey(a.thang));
  res.json({
    success: true,
    data: { ...hydrateEmployee(nv, maps), hopDong: contracts, hop_dong: contracts, bangCong: timesheets, bang_cong: timesheets, bangLuong: payrolls },
  });
}));

router.post('/employees', asyncHandler(async (req, res) => {
  const { maNV, hoTen, soDienThoai, email, ngaySinh, gioiTinh, trinhDo, maPhongBan, maChucVu, ngayVaoLam, trangThai } = req.body;
  if (!hoTen?.trim() || !soDienThoai?.trim()) {
    return sendError(res, 422, 'Họ tên và số điện thoại nhân viên là bắt buộc.');
  }
  const code = maNV?.trim() || await nextSeqCode(NhanVien, 'maNV', 'NV', 3);
  const created = await NhanVien.create({
    maNV: code,
    hoTen: hoTen.trim(),
    soDienThoai: soDienThoai.trim(),
    email: email || null,
    ngaySinh: ngaySinh || null,
    gioiTinh: gioiTinh || 'Nam',
    trinhDo: trinhDo || 'Đại học',
    maPhongBan: maPhongBan || null,
    maChucVu: maChucVu || null,
    ngayVaoLam: ngayVaoLam || todayISO(),
    trangThai: trangThai || 'Đang làm việc',
  });

  // Auto-create login account with default bcrypt('123456') & force password change
  const tkCode = await nextSeqCode(TaiKhoan, 'maTaiKhoan', 'TK', 3);
  const hash = await bcrypt.hash('123456', 10);
  await TaiKhoan.create({
    maTaiKhoan: tkCode,
    maNV: code,
    matKhau: hash,
    vaiTro: 'NhanVien',
    trangThai: 'Hoạt động',
    phaiDoiMatKhau: true,
  });

  const maps = await loadHRMaps();
  res.status(201).json({
    success: true,
    message: `Đã thêm nhân viên ${code} & cấp tài khoản đăng nhập (mật khẩu mặc định: 123456).`,
    data: hydrateEmployee(created.toObject(), maps),
  });
}));

router.put('/employees/:id', asyncHandler(async (req, res) => {
  const allowed = ['hoTen', 'soDienThoai', 'email', 'ngaySinh', 'gioiTinh', 'trinhDo', 'maPhongBan', 'maChucVu', 'ngayVaoLam', 'trangThai'];
  const update = {};
  for (const k of allowed) if (req.body[k] !== undefined) update[k] = req.body[k];
  const updated = await NhanVien.findOneAndUpdate({ maNV: req.params.id }, { $set: update }, { new: true, runValidators: true }).lean();
  if (!updated) return sendError(res, 404, `Không tìm thấy nhân viên ${req.params.id}.`);
  const maps = await loadHRMaps();
  res.json({ success: true, message: 'Đã cập nhật hồ sơ nhân viên.', data: hydrateEmployee(updated, maps) });
}));

router.delete('/employees/:id', asyncHandler(async (req, res) => {
  const maNV = req.params.id;
  // HR-BR06: block deletion if employee has contracts, timesheets, payroll, or operational history
  const [hasHD, hasBC, hasBL, hasPNNVL, hasPNSP, hasPXNVL, hasPXSP, hasLSX] = await Promise.all([
    HopDong.exists({ maNV }),
    BangCong.exists({ maNV }),
    BangLuong.exists({ maNV }),
    PhieuNhapNVL.exists({ $or: [{ maNVTao: maNV }, { maNVNhan: maNV }] }),
    PhieuNhapSP.exists({ $or: [{ maNVTao: maNV }, { maNVNhan: maNV }] }),
    PhieuXuatNVL.exists({ $or: [{ maNVTao: maNV }, { maNVNhan: maNV }] }),
    PhieuXuatSP.exists({ maNVTao: maNV }),
    LenhSanXuat.exists({ maNhanVien: maNV }),
  ]);
  if (hasHD || hasBC || hasBL || hasPNNVL || hasPNSP || hasPXNVL || hasPXSP || hasLSX) {
    return sendError(
      res, 409,
      `Không thể xóa nhân viên ${maNV} do đã phát sinh hợp đồng, bảng công/lương hoặc chứng từ kho/sản xuất (HR-BR06). Vui lòng chuyển trạng thái "Đã nghỉ việc".`
    );
  }
  const deleted = await NhanVien.findOneAndDelete({ maNV }).lean();
  if (!deleted) return sendError(res, 404, `Không tìm thấy nhân viên ${maNV}.`);
  await TaiKhoan.deleteOne({ maNV });
  res.json({ success: true, message: `Đã xóa nhân viên ${maNV} và tài khoản liên kết.` });
}));

// =============================================================================
// 2. DEPARTMENTS & POSITIONS (HR-FR05 -> HR-FR08)
// =============================================================================

router.get('/departments', asyncHandler(async (_req, res) => {
  const [list, counts] = await Promise.all([
    PhongBan.find().sort({ maPhongBan: 1 }).lean(),
    NhanVien.aggregate([{ $group: { _id: '$maPhongBan', count: { $sum: 1 } } }]),
  ]);
  const cMap = new Map(counts.map((r) => [r._id, r.count]));
  res.json({ success: true, data: list.map((d) => ({ ...d, soNhanVien: cMap.get(d.maPhongBan) || 0, nhan_viens_count: cMap.get(d.maPhongBan) || 0 })) });
}));

router.get('/departments/:id', asyncHandler(async (req, res) => {
  const dept = await PhongBan.findOne({ maPhongBan: req.params.id }).lean();
  if (!dept) return sendError(res, 404, `Không tìm thấy phòng ban ${req.params.id}.`);
  const staff = await NhanVien.find({ maPhongBan: dept.maPhongBan }).lean();
  res.json({ success: true, data: { ...dept, nhanViens: staff, nhan_viens: staff } });
}));

router.post('/departments', asyncHandler(async (req, res) => {
  const { maPhongBan, tenPhongBan } = req.body;
  if (!tenPhongBan?.trim()) return sendError(res, 422, 'Tên phòng ban không được để trống.');
  const code = maPhongBan?.trim() || await nextSeqCode(PhongBan, 'maPhongBan', 'PB', 2);
  const created = await PhongBan.create({ maPhongBan: code, tenPhongBan: tenPhongBan.trim() });
  res.status(201).json({ success: true, message: 'Đã thêm phòng ban mới.', data: created });
}));

router.put('/departments/:id', asyncHandler(async (req, res) => {
  const updated = await PhongBan.findOneAndUpdate(
    { maPhongBan: req.params.id },
    { $set: { tenPhongBan: String(req.body.tenPhongBan || '').trim() } },
    { new: true, runValidators: true }
  ).lean();
  if (!updated) return sendError(res, 404, `Không tìm thấy phòng ban ${req.params.id}.`);
  res.json({ success: true, message: 'Đã cập nhật phòng ban.', data: updated });
}));

router.delete('/departments/:id', asyncHandler(async (req, res) => {
  const hasStaff = await NhanVien.exists({ maPhongBan: req.params.id });
  if (hasStaff) return sendError(res, 409, `Không thể xóa phòng ban ${req.params.id} vì đang có nhân viên trực thuộc (HR-FR07).`);
  const deleted = await PhongBan.findOneAndDelete({ maPhongBan: req.params.id }).lean();
  if (!deleted) return sendError(res, 404, `Không tìm thấy phòng ban ${req.params.id}.`);
  res.json({ success: true, message: `Đã xóa phòng ban ${req.params.id}.` });
}));

router.get('/positions', asyncHandler(async (_req, res) => {
  const [list, counts] = await Promise.all([
    ChucVu.find().sort({ maChucVu: 1 }).lean(),
    NhanVien.aggregate([{ $group: { _id: '$maChucVu', count: { $sum: 1 } } }]),
  ]);
  const cMap = new Map(counts.map((r) => [r._id, r.count]));
  res.json({ success: true, data: list.map((d) => ({ ...d, soNhanVien: cMap.get(d.maChucVu) || 0, nhan_viens_count: cMap.get(d.maChucVu) || 0 })) });
}));

router.get('/positions/:id', asyncHandler(async (req, res) => {
  const pos = await ChucVu.findOne({ maChucVu: req.params.id }).lean();
  if (!pos) return sendError(res, 404, `Không tìm thấy chức vụ ${req.params.id}.`);
  const staff = await NhanVien.find({ maChucVu: pos.maChucVu }).lean();
  res.json({ success: true, data: { ...pos, nhanViens: staff, nhan_viens: staff } });
}));

router.post('/positions', asyncHandler(async (req, res) => {
  const { maChucVu, tenChucVu, phuCap } = req.body;
  if (!tenChucVu?.trim()) return sendError(res, 422, 'Tên chức vụ không được để trống.');
  const code = maChucVu?.trim() || await nextSeqCode(ChucVu, 'maChucVu', 'CV', 2);
  const created = await ChucVu.create({ maChucVu: code, tenChucVu: tenChucVu.trim(), phuCap: Number(phuCap || 0) });
  res.status(201).json({ success: true, message: 'Đã thêm chức vụ mới.', data: created });
}));

router.put('/positions/:id', asyncHandler(async (req, res) => {
  const updated = await ChucVu.findOneAndUpdate(
    { maChucVu: req.params.id },
    { $set: { ...(req.body.tenChucVu && { tenChucVu: req.body.tenChucVu.trim() }), ...(req.body.phuCap !== undefined && { phuCap: Number(req.body.phuCap) }) } },
    { new: true, runValidators: true }
  ).lean();
  if (!updated) return sendError(res, 404, `Không tìm thấy chức vụ ${req.params.id}.`);
  res.json({ success: true, message: 'Đã cập nhật chức vụ.', data: updated });
}));

router.delete('/positions/:id', asyncHandler(async (req, res) => {
  const hasStaff = await NhanVien.exists({ maChucVu: req.params.id });
  if (hasStaff) return sendError(res, 409, `Không thể xóa chức vụ ${req.params.id} vì đang có nhân viên đảm nhiệm.`);
  const deleted = await ChucVu.findOneAndDelete({ maChucVu: req.params.id }).lean();
  if (!deleted) return sendError(res, 404, `Không tìm thấy chức vụ ${req.params.id}.`);
  res.json({ success: true, message: `Đã xóa chức vụ ${req.params.id}.` });
}));

// =============================================================================
// 3. CONTRACTS (HR-BR01, HR-BR08)
// =============================================================================

router.get('/contracts', asyncHandler(async (req, res) => {
  const { maNV, trangThai } = req.query;
  const filter = {};
  if (maNV) filter.maNV = maNV;
  if (trangThai) filter.trangThai = trangThai;
  const [list, maps] = await Promise.all([
    HopDong.find(filter).sort({ ngayHieuLuc: -1 }).lean(),
    loadHRMaps(),
  ]);
  res.json({
    success: true,
    data: list.map((c) => ({ ...c, nhanVien: maps.nvMap.get(c.maNV) || null, nhan_vien: maps.nvMap.get(c.maNV) || null })),
  });
}));

router.get('/contracts/:id', asyncHandler(async (req, res) => {
  const c = await HopDong.findOne({ maHopDong: req.params.id }).lean();
  if (!c) return sendError(res, 404, `Không tìm thấy hợp đồng ${req.params.id}.`);
  const nv = await NhanVien.findOne({ maNV: c.maNV }).lean();
  res.json({ success: true, data: { ...c, nhanVien: nv, nhan_vien: nv } });
}));

router.post('/contracts', asyncHandler(async (req, res) => {
  const { maHopDong, maNV, loaiHopDong, ngayHieuLuc, ngayHetHan, mucLuongCoBan, trangThai } = req.body;
  if (!maNV || !loaiHopDong || !ngayHieuLuc) {
    return sendError(res, 422, 'Vui lòng điền đầy đủ mã NV, loại hợp đồng và ngày hiệu lực.');
  }
  const salary = Number(mucLuongCoBan || 0);
  if (salary <= 0) return sendError(res, 422, 'Mức lương cơ bản phải lớn hơn 0 (HR-BR08).');

  // HR-BR01: expire previous active contract if new contract is Hiệu lực
  const status = trangThai || 'Hiệu lực';
  if (status === 'Hiệu lực') {
    await HopDong.updateMany({ maNV, trangThai: 'Hiệu lực' }, { $set: { trangThai: 'Hết hiệu lực' } });
  }
  const code = maHopDong?.trim() || await nextSeqCode(HopDong, 'maHopDong', 'HD-VNPT-', 3);
  const created = await HopDong.create({
    maHopDong: code, maNV, loaiHopDong, ngayHieuLuc, ngayHetHan: ngayHetHan || null, mucLuongCoBan: salary, trangThai: status,
  });
  res.status(201).json({ success: true, message: `Đã ký hợp đồng ${code}.`, data: created });
}));

router.put('/contracts/:id', asyncHandler(async (req, res) => {
  const doc = await HopDong.findOne({ maHopDong: req.params.id });
  if (!doc) return sendError(res, 404, `Không tìm thấy hợp đồng ${req.params.id}.`);
  if (req.body.mucLuongCoBan !== undefined && Number(req.body.mucLuongCoBan) <= 0) {
    return sendError(res, 422, 'Mức lương cơ bản phải lớn hơn 0 (HR-BR08).');
  }
  if (req.body.trangThai === 'Hiệu lực' && doc.trangThai !== 'Hiệu lực') {
    await HopDong.updateMany({ maNV: doc.maNV, trangThai: 'Hiệu lực', maHopDong: { $ne: doc.maHopDong } }, { $set: { trangThai: 'Hết hiệu lực' } });
  }
  ['loaiHopDong', 'ngayHieuLuc', 'ngayHetHan', 'mucLuongCoBan', 'trangThai'].forEach((k) => {
    if (req.body[k] !== undefined) doc[k] = k === 'mucLuongCoBan' ? Number(req.body[k]) : req.body[k];
  });
  await doc.save();
  res.json({ success: true, message: 'Đã cập nhật hợp đồng.', data: doc });
}));

router.delete('/contracts/:id', asyncHandler(async (req, res) => {
  const doc = await HopDong.findOne({ maHopDong: req.params.id }).lean();
  if (!doc) return sendError(res, 404, `Không tìm thấy hợp đồng ${req.params.id}.`);
  if (doc.trangThai === 'Hiệu lực') return sendError(res, 409, 'Không thể xóa hợp đồng đang hiệu lực.');
  const usedInPayroll = await BangLuong.exists({ maHopDong: doc.maHopDong });
  if (usedInPayroll) return sendError(res, 409, 'Không thể xóa hợp đồng đã dùng để tính bảng lương.');
  await HopDong.deleteOne({ maHopDong: req.params.id });
  res.json({ success: true, message: `Đã xóa hợp đồng ${req.params.id}.` });
}));

// =============================================================================
// 4. TIMESHEETS (HR-BR02, BR03, BR04)
// =============================================================================

router.get('/timesheets', asyncHandler(async (req, res) => {
  const actor = getActor(req);
  const { thang, maNV } = req.query;
  const filter = {};
  if (thang) filter.thang = thang;
  if (maNV) filter.maNV = maNV;

  if (actor.role === 'NhanVien' && actor.phone) {
    const me = await NhanVien.findOne({ soDienThoai: actor.phone }).lean();
    if (me) filter.maNV = me.maNV;
  }

  const [list, maps] = await Promise.all([BangCong.find(filter).lean(), loadHRMaps()]);
  list.sort((a, b) => monthSortKey(b.thang) - monthSortKey(a.thang) || a.maNV.localeCompare(b.maNV));
  res.json({
    success: true,
    data: list.map((b) => {
      const nv = maps.nvMap.get(b.maNV);
      const hnv = nv ? hydrateEmployee(nv, maps) : null;
      return { ...b, nhanVien: hnv, nhan_vien: hnv };
    }),
  });
}));

router.post('/timesheets', asyncHandler(async (req, res) => {
  const { maNV, thang, soNgayCong, soGioTangCa, soNgayNghiPhep, lyDoGiaiTrinh } = req.body;
  if (!maNV || !thang) return sendError(res, 422, 'Mã nhân viên và tháng chấm công là bắt buộc.');
  const existing = await BangCong.findOne({ maNV, thang }).lean();
  if (existing?.trangThai === 'DaKhoa') {
    return sendError(res, 409, `Bảng công tháng ${thang} của ${maNV} đã khóa (HR-BR04).`);
  }
  const code = existing?.maBangCong || `BC-${ymFromMonth(thang)}-${maNV}`;
  const doc = await BangCong.findOneAndUpdate(
    { maNV, thang },
    {
      $set: {
        maBangCong: code,
        soNgayCong: Number(soNgayCong ?? 22),
        soGioTangCa: Number(soGioTangCa ?? 0),
        soNgayNghiPhep: Number(soNgayNghiPhep ?? 0),
        trangThai: 'Mở',
        lyDoGiaiTrinh: lyDoGiaiTrinh || 'Ghi nhận chấm công tháng',
      },
    },
    { upsert: true, new: true, runValidators: true }
  ).lean();
  res.status(201).json({ success: true, message: 'Đã lưu bảng công.', data: doc });
}));

router.put('/timesheets/:id', asyncHandler(async (req, res) => {
  const doc = await BangCong.findOne({ maBangCong: req.params.id });
  if (!doc) return sendError(res, 404, `Không tìm thấy bảng công ${req.params.id}.`);
  if (doc.trangThai === 'DaKhoa') return sendError(res, 409, 'Bảng công đã khóa, không thể chỉnh sửa.');
  const note = String(req.body.lyDoGiaiTrinh || '').trim();
  if (note.length < 5) {
    return sendError(res, 422, 'Vui lòng nhập lý do giải trình tối thiểu 5 ký tự.');
  }
  if (req.body.soNgayCong !== undefined) doc.soNgayCong = Number(req.body.soNgayCong);
  if (req.body.soGioTangCa !== undefined) doc.soGioTangCa = Number(req.body.soGioTangCa);
  if (req.body.soNgayNghiPhep !== undefined) doc.soNgayNghiPhep = Number(req.body.soNgayNghiPhep);
  doc.lyDoGiaiTrinh = note;
  await doc.save();
  res.json({ success: true, message: 'Đã cập nhật bảng công.', data: doc });
}));

router.post('/timesheets/lock', asyncHandler(async (req, res) => {
  const { thang } = req.body;
  if (!thang) return sendError(res, 422, 'Vui lòng chọn tháng cần chốt công.');
  const result = await BangCong.updateMany({ thang }, { $set: { trangThai: 'DaKhoa' } });
  res.json({ success: true, message: `Đã chốt công tháng ${thang} (${result.modifiedCount} bản ghi).`, data: result });
}));

// =============================================================================
// 5. PAYROLL (HR-FR17, HR-FR18, HR-FR20)
// =============================================================================

router.get('/payroll', asyncHandler(async (req, res) => {
  const { thang, maNV } = req.query;
  const filter = {};
  if (thang) filter.thang = thang;
  if (maNV) filter.maNV = maNV;
  const [list, maps, bcs] = await Promise.all([
    BangLuong.find(filter).lean(),
    loadHRMaps(),
    BangCong.find(filter).lean(),
  ]);
  const bcMap = toMap(bcs, 'maBangCong');
  list.sort((a, b) => monthSortKey(b.thang) - monthSortKey(a.thang) || a.maNV.localeCompare(b.maNV));
  res.json({
    success: true,
    data: list.map((b) => {
      const nv = maps.nvMap.get(b.maNV);
      const hnv = nv ? hydrateEmployee(nv, maps) : null;
      return {
        ...b,
        nhanVien: hnv,
        nhan_vien: hnv,
        bangCong: bcMap.get(b.maBangCong) || null,
        bang_cong: bcMap.get(b.maBangCong) || null,
      };
    }),
  });
}));

router.post('/payroll/calculate', asyncHandler(async (req, res) => {
  const { thang } = req.body;
  if (!thang) return sendError(res, 422, 'Vui lòng chọn tháng tính lương (MM/YYYY).');
  const [employees, contracts, timesheets, positions] = await Promise.all([
    NhanVien.find({ trangThai: 'Đang làm việc' }).lean(),
    HopDong.find({ trangThai: 'Hiệu lực' }).lean(),
    BangCong.find({ thang }).lean(),
    ChucVu.find().lean(),
  ]);
  const contractMap = toMap(contracts, 'maNV');
  const tsMap = toMap(timesheets, 'maNV');
  const posMap = toMap(positions, 'maChucVu');

  let calculated = 0;
  const ym = ymFromMonth(thang);
  for (const nv of employees) {
    const existing = await BangLuong.findOne({ maNV: nv.maNV, thang }).lean();
    if (existing?.trangThai === 'DaKhoa') continue;
    const hd = contractMap.get(nv.maNV);
    if (!hd) continue;
    const bc = tsMap.get(nv.maNV);
    const workDays = Number(bc?.soNgayCong ?? 22);
    const otHours = Number(bc?.soGioTangCa ?? 0);
    const base = Math.round((Number(hd.mucLuongCoBan) / 22) * workDays);
    const phuCap = Number(posMap.get(nv.maChucVu)?.phuCap || 0);
    const luongTangCa = Math.round((Number(hd.mucLuongCoBan) / 22 / 8) * 1.5 * otHours);
    const khauTru = Math.round(Number(hd.mucLuongCoBan) * 0.105);
    const tongThucNhan = base + phuCap + luongTangCa - khauTru;

    await BangLuong.findOneAndUpdate(
      { maNV: nv.maNV, thang },
      {
        $set: {
          maBangLuong: existing?.maBangLuong || `BL-${ym}-${nv.maNV}`,
          maBangCong: bc?.maBangCong || null,
          maHopDong: hd.maHopDong,
          luongCoBan: base,
          phuCap,
          luongTangCa,
          khauTru,
          tongThucNhan,
          trangThai: 'TamTinh',
        },
      },
      { upsert: true }
    );
    calculated += 1;
  }

  res.json({ success: true, message: `Đã tính lương tự động tháng ${thang} cho ${calculated} nhân viên.` });
}));

router.put('/payroll/:id', asyncHandler(async (req, res) => {
  const actor = getActor(req);
  const doc = await BangLuong.findOne({ maBangLuong: req.params.id });
  if (!doc) return sendError(res, 404, `Không tìm thấy bảng lương ${req.params.id}.`);
  if (doc.trangThai === 'DaKhoa') return sendError(res, 409, 'Bảng lương đã khóa, không thể chỉnh sửa.');
  ['luongCoBan', 'phuCap', 'luongTangCa', 'khauTru'].forEach((k) => {
    if (req.body[k] !== undefined) doc[k] = Number(req.body[k]);
  });
  doc.tongThucNhan = doc.luongCoBan + doc.phuCap + doc.luongTangCa - doc.khauTru;
  doc.nguoiSua = actor.name;
  doc.lyDoSua = req.body.lyDoSua || 'Điều chỉnh lương';
  await doc.save();
  res.json({ success: true, message: 'Đã cập nhật bảng lương.', data: doc });
}));

router.post('/payroll/lock', asyncHandler(async (req, res) => {
  const { thang } = req.body;
  if (!thang) return sendError(res, 422, 'Vui lòng chọn tháng cần khóa lương.');
  const result = await BangLuong.updateMany({ thang }, { $set: { trangThai: 'DaKhoa' } });
  res.json({ success: true, message: `Đã khóa bảng lương tháng ${thang} (${result.modifiedCount} bản ghi).` });
}));

router.post('/payroll/unlock', asyncHandler(async (req, res) => {
  const { thang } = req.body;
  if (!thang) return sendError(res, 422, 'Vui lòng chọn tháng cần mở khóa lương.');
  const result = await BangLuong.updateMany({ thang }, { $set: { trangThai: 'TamTinh' } });
  res.json({ success: true, message: `Đã mở khóa bảng lương tháng ${thang} (${result.modifiedCount} bản ghi).` });
}));

router.get('/payroll/export', asyncHandler(async (req, res) => {
  const { thang } = req.query;
  const targetMonth = thang || '12/2026';
  const [list, maps] = await Promise.all([BangLuong.find({ thang: targetMonth }).sort({ maNV: 1 }).lean(), loadHRMaps()]);
  const chiTiet = list.map((b) => {
    const nv = maps.nvMap.get(b.maNV);
    const hnv = nv ? hydrateEmployee(nv, maps) : null;
    return {
      ...b,
      nhanVien: hnv,
      nhan_vien: hnv,
    };
  });
  res.json({
    success: true,
    data: {
      thang: targetMonth,
      tongNhanSu: chiTiet.length,
      tongQuyLuong: chiTiet.reduce((s, r) => s + Number(r.tongThucNhan || 0), 0),
      tongKhauTruBaoHiem: chiTiet.reduce((s, r) => s + Number(r.khauTru || 0), 0),
      tongPhuCap: chiTiet.reduce((s, r) => s + Number(r.phuCap || 0), 0),
      chiTiet,
    },
  });
}));

// =============================================================================
// 6. ACCOUNTS & AUTH (HR-FR21 -> HR-FR24, HR-BR11)
// =============================================================================

router.get('/accounts', asyncHandler(async (_req, res) => {
  const [list, maps] = await Promise.all([
    TaiKhoan.find().select('-matKhau').sort({ maTaiKhoan: 1 }).lean(),
    loadHRMaps(),
  ]);
  res.json({
    success: true,
    data: list.map((t) => ({ ...t, nhanVien: maps.nvMap.get(t.maNV) || null, nhan_vien: maps.nvMap.get(t.maNV) || null })),
  });
}));

router.post('/auth/login', asyncHandler(async (req, res) => {
  const { soDienThoai, matKhau } = req.body;
  if (!soDienThoai || !matKhau) {
    return sendError(res, 422, 'Vui lòng nhập số điện thoại và mật khẩu.');
  }
  const nv = await NhanVien.findOne({ soDienThoai: String(soDienThoai).trim() }).lean();
  if (!nv) return sendError(res, 401, 'Số điện thoại không tồn tại trong hệ thống VNPT.');
  const tk = await TaiKhoan.findOne({ maNV: nv.maNV });
  if (!tk) return sendError(res, 401, 'Nhân viên chưa được cấp tài khoản.');
  if (tk.trangThai === 'Khóa') return sendError(res, 403, 'Tài khoản đã bị khóa. Vui lòng liên hệ Ban Nhân Sự.');

  const ok = await bcrypt.compare(String(matKhau), tk.matKhau);
  if (!ok) return sendError(res, 401, 'Mật khẩu không chính xác.');

  const [pb, cv] = await Promise.all([
    nv.maPhongBan ? PhongBan.findOne({ maPhongBan: nv.maPhongBan }).lean() : null,
    nv.maChucVu ? ChucVu.findOne({ maChucVu: nv.maChucVu }).lean() : null,
  ]);
  res.json({
    success: true,
    message: 'Đăng nhập thành công.',
    data: {
      maNV: nv.maNV,
      hoTen: nv.hoTen,
      soDienThoai: nv.soDienThoai,
      email: nv.email,
      phongBan: pb?.tenPhongBan || null,
      chucVu: cv?.tenChucVu || null,
      vaiTro: tk.vaiTro,
      phaiDoiMatKhau: tk.phaiDoiMatKhau,
    },
  });
}));

router.post('/auth/change-password', asyncHandler(async (req, res) => {
  const { maNV, soDienThoai, matKhauCu, matKhauMoi } = req.body;
  if (!matKhauMoi || String(matKhauMoi).length < 6) {
    return sendError(res, 422, 'Mật khẩu mới phải có tối thiểu 6 ký tự.');
  }
  if (String(matKhauMoi) === '123456') {
    return sendError(res, 422, 'Mật khẩu mới không được trùng mật khẩu mặc định 123456 (HR-BR11).');
  }
  let nv = null;
  if (maNV) nv = await NhanVien.findOne({ maNV }).lean();
  else if (soDienThoai) nv = await NhanVien.findOne({ soDienThoai }).lean();
  if (!nv) return sendError(res, 404, 'Không tìm thấy tài khoản nhân viên.');

  const tk = await TaiKhoan.findOne({ maNV: nv.maNV });
  if (!tk) return sendError(res, 404, 'Tài khoản không tồn tại.');
  if (matKhauCu) {
    const ok = await bcrypt.compare(String(matKhauCu), tk.matKhau);
    if (!ok) return sendError(res, 401, 'Mật khẩu hiện tại không chính xác.');
  }
  tk.matKhau = await bcrypt.hash(String(matKhauMoi), 10);
  tk.phaiDoiMatKhau = false;
  await tk.save();
  res.json({ success: true, message: 'Đổi mật khẩu thành công.' });
}));

router.put('/accounts/:id/toggle-lock', asyncHandler(async (req, res) => {
  const tk = await TaiKhoan.findOne({ maTaiKhoan: req.params.id });
  if (!tk) return sendError(res, 404, `Không tìm thấy tài khoản ${req.params.id}.`);
  tk.trangThai = tk.trangThai === 'Hoạt động' ? 'Khóa' : 'Hoạt động';
  await tk.save();
  res.json({
    success: true,
    message: `Đã ${tk.trangThai === 'Khóa' ? 'khóa' : 'mở khóa'} tài khoản ${tk.maTaiKhoan}.`,
    data: { maTaiKhoan: tk.maTaiKhoan, maNV: tk.maNV, vaiTro: tk.vaiTro, trangThai: tk.trangThai },
  });
}));

router.put('/accounts/:id/assign-role', asyncHandler(async (req, res) => {
  const { vaiTro } = req.body;
  const allowed = ['QuanLyNhanSu', 'ChuyenVienNhanSu', 'NhanVien'];
  if (!allowed.includes(vaiTro)) return sendError(res, 422, 'Vai trò không hợp lệ.');
  const tk = await TaiKhoan.findOneAndUpdate(
    { maTaiKhoan: req.params.id },
    { $set: { vaiTro } },
    { new: true }
  ).select('-matKhau').lean();
  if (!tk) return sendError(res, 404, `Không tìm thấy tài khoản ${req.params.id}.`);
  res.json({ success: true, message: 'Đã phân quyền tài khoản.', data: tk });
}));

export default router;
