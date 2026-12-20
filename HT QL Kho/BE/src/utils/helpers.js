// Shared helpers for MongoDB VNPT ERP Backend

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function addDaysISO(days, baseDate = new Date()) {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function nowDateTime() {
  const d = new Date();
  return d.toISOString().replace('T', ' ').slice(0, 19);
}

export function compactDate() {
  return todayISO().replace(/-/g, '');
}

export function escapeRegex(str = '') {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function ciRegex(keyword = '') {
  return new RegExp(escapeRegex(String(keyword).trim()), 'i');
}

// Chronological sort key for "MM/YYYY" strings (fixes string sorting across years!)
export function monthSortKey(mmYYYY = '') {
  const parts = String(mmYYYY).split('/');
  if (parts.length !== 2) return 0;
  return Number(parts[1]) * 100 + Number(parts[0]);
}

// Async route wrapper so Express 5 handles errors consistently
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// Build lookup Map by key field from array of lean docs
export function toMap(docs = [], key) {
  const map = new Map();
  for (const doc of docs) {
    if (doc && doc[key] != null) map.set(doc[key], doc);
  }
  return map;
}

// Format a clean error response with HTTP status
export function sendError(res, status, message, extra = {}) {
  return res.status(status).json({ success: false, message, ...extra });
}

// Convert Mongoose Validation / Duplicate key error into friendly Vietnamese message
export function handleMongoError(err, res) {
  if (err?.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'mã định danh';
    return sendError(res, 422, `Giá trị trường "${field}" đã tồn tại trong cơ sở dữ liệu MongoDB.`);
  }
  if (err?.name === 'ValidationError') {
    const msgs = Object.values(err.errors || {}).map((e) => e.message);
    return sendError(res, 422, msgs.join(' | ') || 'Dữ liệu đầu vào không hợp lệ.');
  }
  console.error('[API Error]', err);
  return sendError(res, 500, 'Lỗi máy chủ MongoDB: ' + (err?.message || 'Không xác định'));
}

// Add both snake_case and camelCase nested keys for full Frontend compatibility
export function withAliases(obj, aliases) {
  if (!obj) return obj;
  const out = { ...obj };
  for (const [k, v] of Object.entries(aliases)) {
    out[k] = v;
  }
  return out;
}

// Compute TonKho derived display fields (matches previous Eloquent appends)
export function decorateTonKho(lot, { spMap, nvlMap, khoMap } = {}) {
  if (!lot) return null;
  const sp = lot.maSanPham || lot.maSP ? spMap?.get(lot.maSanPham || lot.maSP) || null : null;
  const nvl = lot.maNVL ? nvlMap?.get(lot.maNVL) || null : null;
  const kho = lot.maKho ? khoMap?.get(lot.maKho) || null : null;
  const qty = Number(lot.soLuongTonHienTai || 0);
  const pack = Number(lot.soLuongDongGoi || 1);
  const vol = Number(lot.dungTichDonVi || 1);
  const unit = lot.donViDoLuong || (sp ? 'thiết bị' : 'cái');
  const donViLoai = sp?.donViTinh || nvl?.donVi || 'Đơn vị';
  const total = Math.round(qty * pack * vol * 100) / 100;

  return {
    ...lot,
    maSP: lot.maSP || lot.maSanPham || null,
    maSanPham: lot.maSanPham || lot.maSP || null,
    donViLoai,
    tongDungTichTinhToan: total,
    tongDungTichQuyDoi: total,
    chuoiQuyDoi:
      pack > 1
        ? `${qty} ${donViLoai} (${pack} đơn vị x ${vol} ${unit}) = ${total} ${unit}`
        : `${qty} ${donViLoai} (1 x ${vol} ${unit}) = ${total} ${unit}`,
    sanPham: sp,
    san_pham: sp,
    nguyenVatLieu: nvl,
    nguyen_vat_lieu: nvl,
    kho,
  };
}
