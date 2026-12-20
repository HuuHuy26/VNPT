import mongoose from 'mongoose';

const { Schema } = mongoose;

const baseOptions = {
  versionKey: false,
  timestamps: false,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
};

// =============================================================================
// PHÂN HỆ 1: QUẢN LÝ NHÂN SỰ & TIỀN LƯƠNG (HRM) — 7 COLLECTIONS
// =============================================================================

const PhongBanSchema = new Schema({
  maPhongBan: { type: String, required: true, unique: true, trim: true, maxlength: 20 },
  tenPhongBan: { type: String, required: true, trim: true, maxlength: 150 },
}, { ...baseOptions, collection: 'phong_ban' });

const ChucVuSchema = new Schema({
  maChucVu: { type: String, required: true, unique: true, trim: true, maxlength: 20 },
  tenChucVu: { type: String, required: true, trim: true, maxlength: 120 },
  phuCap: { type: Number, default: 0, min: 0 },
}, { ...baseOptions, collection: 'chuc_vu' });

const NhanVienSchema = new Schema({
  maNV: { type: String, required: true, unique: true, trim: true, maxlength: 20 },
  hoTen: { type: String, required: true, trim: true, maxlength: 100 },
  soDienThoai: { type: String, required: true, unique: true, trim: true, maxlength: 20 },
  email: { type: String, default: null, trim: true, maxlength: 120 },
  ngaySinh: { type: String, default: null },
  gioiTinh: { type: String, default: 'Nam' },
  trinhDo: { type: String, default: 'Đại học' },
  maPhongBan: { type: String, default: null, index: true },
  maChucVu: { type: String, default: null, index: true },
  ngayVaoLam: { type: String, default: null },
  trangThai: { type: String, default: 'Đang làm việc', index: true },
}, { ...baseOptions, collection: 'nhan_vien' });

const HopDongSchema = new Schema({
  maHopDong: { type: String, required: true, unique: true, trim: true, maxlength: 20 },
  maNV: { type: String, required: true, index: true },
  loaiHopDong: { type: String, required: true, trim: true },
  ngayHieuLuc: { type: String, required: true },
  ngayHetHan: { type: String, default: null },
  mucLuongCoBan: { type: Number, required: true, min: 0 },
  trangThai: { type: String, default: 'Hiệu lực', enum: ['Hiệu lực', 'Hết hiệu lực', 'Đã hủy'] },
}, { ...baseOptions, collection: 'hop_dong' });

const BangCongSchema = new Schema({
  maBangCong: { type: String, required: true, unique: true, trim: true, maxlength: 30 },
  maNV: { type: String, required: true, index: true },
  thang: { type: String, required: true, index: true }, // MM/YYYY
  soNgayCong: { type: Number, default: 22, min: 0, max: 31 },
  soGioTangCa: { type: Number, default: 0, min: 0, max: 100 },
  soNgayNghiPhep: { type: Number, default: 0, min: 0, max: 12 },
  trangThai: { type: String, default: 'Mở' },
  lyDoGiaiTrinh: { type: String, default: null },
}, { ...baseOptions, collection: 'bang_cong' });
BangCongSchema.index({ maNV: 1, thang: 1 }, { unique: true });

const BangLuongSchema = new Schema({
  maBangLuong: { type: String, required: true, unique: true, trim: true, maxlength: 30 },
  maNV: { type: String, required: true, index: true },
  maBangCong: { type: String, default: null },
  maHopDong: { type: String, default: null },
  thang: { type: String, required: true, index: true }, // MM/YYYY
  luongCoBan: { type: Number, default: 0 },
  phuCap: { type: Number, default: 0 },
  luongTangCa: { type: Number, default: 0 },
  khauTru: { type: Number, default: 0 },
  tongThucNhan: { type: Number, default: 0 },
  trangThai: { type: String, default: 'TamTinh' }, // TamTinh | DaKhoa
  nguoiSua: { type: String, default: null },
  lyDoSua: { type: String, default: null },
}, { ...baseOptions, collection: 'bang_luong' });
BangLuongSchema.index({ maNV: 1, thang: 1 }, { unique: true });

const TaiKhoanSchema = new Schema({
  maTaiKhoan: { type: String, required: true, unique: true, trim: true, maxlength: 20 },
  maNV: { type: String, required: true, unique: true },
  matKhau: { type: String, required: true },
  vaiTro: {
    type: String,
    default: 'NhanVien',
    enum: ['QuanLyNhanSu', 'ChuyenVienNhanSu', 'NhanVien'],
  },
  trangThai: { type: String, default: 'Hoạt động', enum: ['Hoạt động', 'Khóa'] },
  phaiDoiMatKhau: { type: Boolean, default: false },
}, { ...baseOptions, collection: 'tai_khoan' });

// =============================================================================
// PHÂN HỆ 2: QUẢN LÝ KHO THÔNG MINH (WMS) — 11 COLLECTIONS
// =============================================================================

const KhoSchema = new Schema({
  maKho: { type: String, required: true, unique: true, trim: true, maxlength: 20 },
  tenKho: { type: String, required: true, trim: true, maxlength: 150 },
  diaChi: { type: String, default: null },
  loaiKho: { type: String, default: 'Kho thành phẩm' },
}, { ...baseOptions, collection: 'kho' });

const LoaiNVLSchema = new Schema({
  maLoaiNVL: { type: String, required: true, unique: true, trim: true, maxlength: 20 },
  tenLoaiNVL: { type: String, required: true, trim: true, maxlength: 120 },
  ghiChu: { type: String, default: null },
}, { ...baseOptions, collection: 'loai_nvl' });

const NguyenVatLieuSchema = new Schema({
  maNVL: { type: String, required: true, unique: true, trim: true, maxlength: 20 },
  maLoaiNVL: { type: String, default: null, index: true },
  tenNVL: { type: String, required: true, trim: true, maxlength: 150 },
  donVi: { type: String, default: 'Cái' },
  ghiChu: { type: String, default: null },
  hanSuDung: { type: String, default: '24 tháng' },
}, { ...baseOptions, collection: 'nguyen_vat_lieu' });

const NhaCungCapSchema = new Schema({
  maNCC: { type: String, required: true, unique: true, trim: true, maxlength: 20 },
  tenNCC: { type: String, required: true, trim: true, maxlength: 150 },
  maSoThue: { type: String, default: null },
  diaChi: { type: String, default: null },
  soDienThoai: { type: String, default: null },
  email: { type: String, default: null },
}, { ...baseOptions, collection: 'nha_cung_cap' });

const SanPhamSchema = new Schema({
  maSanPham: { type: String, required: true, unique: true, trim: true, maxlength: 20 },
  tenSanPham: { type: String, required: true, trim: true, maxlength: 255 },
  donViTinh: { type: String, default: 'Thiết bị' },
  donGia: { type: Number, default: 0, min: 0 },
  trangThai: { type: String, default: 'Đang kinh doanh' },
  ghiChu: { type: String, default: null },
  hanSuDung: { type: String, default: '2029-12-31' },
}, { ...baseOptions, collection: 'san_pham' });

const TonKhoSchema = new Schema({
  maTonKho: { type: String, required: true, unique: true, trim: true, maxlength: 50 },
  tenTonKho: { type: String, default: null },
  maKho: { type: String, default: 'KHO-HL01', index: true },
  maSP: { type: String, default: null, index: true },
  maSanPham: { type: String, default: null, index: true },
  maNVL: { type: String, default: null, index: true },
  ngaySanXuat: { type: String, default: null },
  hanSuDung: { type: String, default: null, index: true },
  soLuongNhap: { type: Number, default: 0 },
  soLuongTonHienTai: { type: Number, default: 0 },
  dungTichDonVi: { type: Number, default: 1 },
  donViDoLuong: { type: String, default: 'thiết bị' },
  soLuongDongGoi: { type: Number, default: 1 },
  tongDungTichQuyDoi: { type: Number, default: 0 },
  trangThaiHSD: { type: String, default: 'Còn hạn' },
  trangThaiChatLuong: { type: String, default: 'Đạt' },
  trangThai: { type: String, default: 'Còn hạn' },
  ghiChu: { type: String, default: null },
}, { ...baseOptions, collection: 'ton_kho' });

TonKhoSchema.pre('save', function (next) {
  const qty = Number(this.soLuongTonHienTai || 0);
  const pack = Number(this.soLuongDongGoi || 1);
  const vol = Number(this.dungTichDonVi || 1);
  this.tongDungTichQuyDoi = Math.round(qty * pack * vol * 100) / 100;
  if (this.maSanPham && !this.maSP) this.maSP = this.maSanPham;
  if (this.maSP && !this.maSanPham) this.maSanPham = this.maSP;
  next();
});

const PhieuNhapNVLChiTietSub = new Schema({
  maTonKho: { type: String, required: true },
  soLuong: { type: Number, required: true, min: 1 },
  donGia: { type: Number, default: 0 },
  thanhTien: { type: Number, default: 0 },
  ngaySanXuat: { type: String, default: null },
  hanSuDung: { type: String, default: null },
  ghiChu: { type: String, default: null },
}, { _id: false });

const PhieuNhapNVLSchema = new Schema({
  maPhieuNhapNVL: { type: String, required: true, unique: true, trim: true },
  maNCC: { type: String, required: true, index: true },
  maNVTao: { type: String, default: 'NV001' },
  maNVNhan: { type: String, default: 'NV006' },
  ngayNhap: { type: String, required: true },
  trangThai: { type: String, default: 'Chờ duyệt' },
  ghiChu: { type: String, default: null },
  chiTiets: { type: [PhieuNhapNVLChiTietSub], default: [] },
}, { ...baseOptions, collection: 'phieu_nhap_nvl' });

const PhieuNhapSPChiTietSub = new Schema({
  maSP: { type: String, default: null },
  maSanPham: { type: String, required: true },
  maTonKho: { type: String, default: null },
  soLuong: { type: Number, required: true, min: 1 },
  soLuongNhap: { type: Number, default: 0 },
  ngaySanXuat: { type: String, default: null },
  hanSuDung: { type: String, default: null },
  ghiChu: { type: String, default: null },
}, { _id: false });

const PhieuNhapSPSchema = new Schema({
  maPhieuNhapSP: { type: String, required: true, unique: true, trim: true },
  maXuong: { type: String, default: 'NM-HOALAC-01' },
  maNVTao: { type: String, default: 'NV006' },
  maNVNhan: { type: String, default: 'NV001' },
  ngayNhap: { type: String, required: true },
  trangThai: { type: String, default: 'Chờ duyệt' },
  ghiChu: { type: String, default: null },
  maPhieuYCXSP: { type: String, default: null },
  chiTiets: { type: [PhieuNhapSPChiTietSub], default: [] },
}, { ...baseOptions, collection: 'phieu_nhap_sp' });

const PhieuXuatChiTietSub = new Schema({
  maTonKho: { type: String, required: true },
  soLuong: { type: Number, required: true, min: 1 },
  ghiChu: { type: String, default: null },
}, { _id: false });

const PhieuXuatNVLSchema = new Schema({
  maPhieuXuatNVL: { type: String, required: true, unique: true, trim: true },
  maXuong: { type: String, default: 'Dây chuyền SMT Hòa Lạc' },
  maNVTao: { type: String, default: 'NV001' },
  maNVNhan: { type: String, default: 'NV003' },
  ngayXuat: { type: String, required: true },
  trangThai: { type: String, default: 'Chờ duyệt' },
  ghiChu: { type: String, default: null },
  maPhieuYeuCauNVL: { type: String, default: null },
  chiTiets: { type: [PhieuXuatChiTietSub], default: [] },
}, { ...baseOptions, collection: 'phieu_xuat_nvl' });

const PhieuXuatSPSchema = new Schema({
  maPhieuXuatSP: { type: String, required: true, unique: true, trim: true },
  donViNhan: { type: String, required: true },
  maNVTao: { type: String, default: 'NV001' },
  ngayXuat: { type: String, required: true },
  trangThai: { type: String, default: 'Chờ duyệt' },
  ghiChu: { type: String, default: null },
  chiTiets: { type: [PhieuXuatChiTietSub], default: [] },
}, { ...baseOptions, collection: 'phieu_xuat_sp' });

const DeNghiBoSungSanPhamSchema = new Schema({
  maDeNghi: { type: String, required: true, unique: true, trim: true },
  maSanPham: { type: String, required: true, index: true },
  maKho: { type: String, required: true, index: true },
  soLuong: { type: Number, required: true, min: 1 },
  ngayDeNghi: { type: String, required: true },
  ngayCanHang: { type: String, default: null },
  trangThai: { type: String, default: 'ChoDuyet' },
  maNV: { type: String, default: 'NV001' },
  ghiChu: { type: String, default: null },
}, { ...baseOptions, collection: 'de_nghi_bo_sung_sp' });

// =============================================================================
// PHÂN HỆ 3: QUẢN LÝ SẢN XUẤT THIẾT BỊ VIỄN THÔNG (MES) — 9 COLLECTIONS
// =============================================================================

const LenhSanXuatChiTietSub = new Schema({
  maSanPham: { type: String, required: true },
  soLuong: { type: Number, required: true, min: 1 },
  ghiChu: { type: String, default: null },
}, { _id: false });

const LenhSanXuatSchema = new Schema({
  maLenh: { type: String, required: true, unique: true, trim: true },
  maNhanVien: { type: String, default: 'NV003' },
  tenLenh: { type: String, required: true },
  ngayTaoLenh: { type: String, required: true },
  trangThai: { type: String, default: 'Chờ duyệt' },
  chiTiets: { type: [LenhSanXuatChiTietSub], default: [] },
}, { ...baseOptions, collection: 'lenh_san_xuat' });

const CongDoanSchema = new Schema({
  maCongDoan: { type: String, required: true, unique: true, trim: true },
  maLenh: { type: String, required: true, index: true },
  maNhanVien: { type: String, default: 'NV003' },
  tenLenh: { type: String, required: true },
  nhanCong: { type: Number, default: 4 },
  ngayBatDau: { type: String, default: null },
  ngayKetThuc: { type: String, default: null },
  chiPhi: { type: Number, default: 0 },
  thanhPham: { type: String, default: null },
  soLuongThanhPham: { type: Number, default: 0 },
  khau: { type: Number, default: 1 },
  trangThai: { type: String, default: 'Chờ thực hiện' },
}, { ...baseOptions, collection: 'cong_doan' });

const BanThanhPhamSchema = new Schema({
  maBTP: { type: String, required: true, unique: true, trim: true },
  tenBTP: { type: String, required: true },
  maCongDoan: { type: String, default: null, index: true },
  soLuong: { type: Number, default: 0 },
  donVi: { type: String, default: 'Bo mạch' },
  trangThai: { type: String, default: 'Đạt chuẩn' },
  ghiChu: { type: String, default: null },
}, { ...baseOptions, collection: 'ban_thanh_pham' });

const PhieuYeuCauNVLChiTietSub = new Schema({
  maNVL: { type: String, required: true },
  tenNVL: { type: String, default: null },
  soLuong: { type: Number, required: true, min: 1 },
}, { _id: false });

const PhieuYeuCauNVLSchema = new Schema({
  maPhieuYCNVL: { type: String, required: true, unique: true, trim: true },
  maCongDoan: { type: String, default: null },
  maLenh: { type: String, required: true, index: true },
  maNhanVien: { type: String, default: 'NV003' },
  ngayYeuCau: { type: String, required: true },
  trangThai: { type: String, default: 'Chưa xử lý' },
  ghiChu: { type: String, default: null },
  chiTiets: { type: [PhieuYeuCauNVLChiTietSub], default: [] },
}, { ...baseOptions, collection: 'phieu_yeu_cau_nvl' });

const PhieuYeuCauBTPChiTietSub = new Schema({
  maBTP: { type: String, required: true },
  tenBTP: { type: String, default: null },
  soLuong: { type: Number, required: true, min: 1 },
}, { _id: false });

const PhieuYeuCauBTPSchema = new Schema({
  maPhieuYCBTP: { type: String, required: true, unique: true, trim: true },
  maCongDoan: { type: String, default: null },
  maLenh: { type: String, default: null },
  maNhanVien: { type: String, default: 'NV003' },
  ngayYeuCau: { type: String, required: true },
  trangThai: { type: String, default: 'Chờ bàn giao' },
  ghiChu: { type: String, default: null },
  chiTiets: { type: [PhieuYeuCauBTPChiTietSub], default: [] },
}, { ...baseOptions, collection: 'phieu_yeu_cau_btp' });

const TienDoSanXuatChiTietSub = new Schema({
  maBTP: { type: String, required: true },
  soLuong: { type: Number, default: 0 },
  trangThai: { type: String, default: 'Đạt chuẩn' },
}, { _id: false });

const TienDoSanXuatSchema = new Schema({
  maTienDoSX: { type: String, required: true, unique: true, trim: true },
  maCongDoan: { type: String, default: null },
  maLenh: { type: String, default: null },
  maNhanVien: { type: String, default: 'NV003' },
  ngaySX: { type: String, required: true },
  chiTiets: { type: [TienDoSanXuatChiTietSub], default: [] },
}, { ...baseOptions, collection: 'tien_do_san_xuat' });

const PhieuNghiemThuSchema = new Schema({
  maPhieuNghiemThu: { type: String, required: true, unique: true, trim: true },
  maCongDoan: { type: String, default: null },
  maLenh: { type: String, required: true, index: true },
  maNhanVien: { type: String, default: 'NV007' },
  tongSoLuongSanPham: { type: Number, required: true, min: 1 },
  tongSoLuongDat: { type: Number, required: true, min: 0 },
  tongSoLuongKhongDat: { type: Number, required: true, min: 0 },
  ngayNghiemThu: { type: String, required: true },
  ghiChu: { type: String, default: null },
}, { ...baseOptions, collection: 'phieu_nghiem_thu' });

const PhieuSanXuatBuSchema = new Schema({
  maPhieuBu: { type: String, required: true, unique: true, trim: true },
  maLenh: { type: String, required: true, index: true },
  maSanPham: { type: String, required: true },
  maPhieuNghiemThu: { type: String, required: true, index: true },
  soLuongKhongDat: { type: Number, required: true, min: 1 },
  ghiChu: { type: String, default: null },
}, { ...baseOptions, collection: 'phieu_san_xuat_bu' });

const PhieuYeuCauXuatSPChiTietSub = new Schema({
  maSanPham: { type: String, required: true },
  soLuong: { type: Number, required: true, min: 1 },
  ngaySanXuat: { type: String, default: null },
  hanSuDung: { type: String, default: null },
  ghiChu: { type: String, default: null },
}, { _id: false });

const PhieuYeuCauXuatSPSchema = new Schema({
  maPhieuYCXSP: { type: String, required: true, unique: true, trim: true },
  maPhieuNghiemThu: { type: String, default: null, index: true },
  maNhanVien: { type: String, default: 'NV003' },
  ngayYeuCau: { type: String, required: true },
  trangThai: { type: String, default: 'Chưa xác nhận' },
  ghiChu: { type: String, default: null },
  chiTiets: { type: [PhieuYeuCauXuatSPChiTietSub], default: [] },
}, { ...baseOptions, collection: 'phieu_yeu_cau_xuat_sp' });

// Export all 27 MongoDB collections
export const PhongBan = mongoose.model('PhongBan', PhongBanSchema);
export const ChucVu = mongoose.model('ChucVu', ChucVuSchema);
export const NhanVien = mongoose.model('NhanVien', NhanVienSchema);
export const HopDong = mongoose.model('HopDong', HopDongSchema);
export const BangCong = mongoose.model('BangCong', BangCongSchema);
export const BangLuong = mongoose.model('BangLuong', BangLuongSchema);
export const TaiKhoan = mongoose.model('TaiKhoan', TaiKhoanSchema);

export const Kho = mongoose.model('Kho', KhoSchema);
export const LoaiNVL = mongoose.model('LoaiNVL', LoaiNVLSchema);
export const NguyenVatLieu = mongoose.model('NguyenVatLieu', NguyenVatLieuSchema);
export const NhaCungCap = mongoose.model('NhaCungCap', NhaCungCapSchema);
export const SanPham = mongoose.model('SanPham', SanPhamSchema);
export const TonKho = mongoose.model('TonKho', TonKhoSchema);
export const PhieuNhapNVL = mongoose.model('PhieuNhapNVL', PhieuNhapNVLSchema);
export const PhieuNhapSP = mongoose.model('PhieuNhapSP', PhieuNhapSPSchema);
export const PhieuXuatNVL = mongoose.model('PhieuXuatNVL', PhieuXuatNVLSchema);
export const PhieuXuatSP = mongoose.model('PhieuXuatSP', PhieuXuatSPSchema);
export const DeNghiBoSungSanPham = mongoose.model('DeNghiBoSungSanPham', DeNghiBoSungSanPhamSchema);

export const LenhSanXuat = mongoose.model('LenhSanXuat', LenhSanXuatSchema);
export const CongDoan = mongoose.model('CongDoan', CongDoanSchema);
export const BanThanhPham = mongoose.model('BanThanhPham', BanThanhPhamSchema);
export const PhieuYeuCauNVL = mongoose.model('PhieuYeuCauNVL', PhieuYeuCauNVLSchema);
export const PhieuYeuCauBTP = mongoose.model('PhieuYeuCauBTP', PhieuYeuCauBTPSchema);
export const TienDoSanXuat = mongoose.model('TienDoSanXuat', TienDoSanXuatSchema);
export const PhieuNghiemThu = mongoose.model('PhieuNghiemThu', PhieuNghiemThuSchema);
export const PhieuSanXuatBu = mongoose.model('PhieuSanXuatBu', PhieuSanXuatBuSchema);
export const PhieuYeuCauXuatSP = mongoose.model('PhieuYeuCauXuatSP', PhieuYeuCauXuatSPSchema);
