import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDB } from './config/db.js';
import {
  PhongBan, ChucVu, NhanVien, HopDong, BangCong, BangLuong, TaiKhoan,
  Kho, LoaiNVL, NguyenVatLieu, NhaCungCap, SanPham, TonKho,
  PhieuNhapNVL, PhieuNhapSP, PhieuXuatNVL, PhieuXuatSP, DeNghiBoSungSanPham,
  LenhSanXuat, CongDoan, BanThanhPham, PhieuYeuCauNVL, PhieuYeuCauBTP,
  TienDoSanXuat, PhieuNghiemThu, PhieuSanXuatBu, PhieuYeuCauXuatSP,
} from './models/index.js';
import { addDaysISO, todayISO } from './utils/helpers.js';

export async function runSeed({ silent = false } = {}) {
  const log = (...args) => { if (!silent) console.log(...args); };

  // Clear all 27 collections cleanly
  const allModels = [
    TaiKhoan, BangLuong, BangCong, HopDong, NhanVien, ChucVu, PhongBan,
    PhieuSanXuatBu, PhieuYeuCauXuatSP, PhieuNghiemThu, TienDoSanXuat,
    PhieuYeuCauBTP, PhieuYeuCauNVL, BanThanhPham, CongDoan, LenhSanXuat,
    DeNghiBoSungSanPham, PhieuXuatSP, PhieuXuatNVL, PhieuNhapSP, PhieuNhapNVL,
    TonKho, SanPham, NhaCungCap, NguyenVatLieu, LoaiNVL, Kho,
  ];
  await Promise.all(allModels.map((M) => M.deleteMany({})));

  // 1. HRM — PHÒNG BAN & CHỨC VỤ
  await PhongBan.insertMany([
    { maPhongBan: 'PB01', tenPhongBan: 'Ban Tổng Giám Đốc & Điều Hành VNPT Technology' },
    { maPhongBan: 'PB02', tenPhongBan: 'Trung Tâm Kho Vận & Chuỗi Cung Ứng Thiết Bị Số' },
    { maPhongBan: 'PB03', tenPhongBan: 'Nhà Máy Sản Xuất Thiết Bị Viễn Thông CNC Hòa Lạc' },
    { maPhongBan: 'PB04', tenPhongBan: 'Trung Tâm Nghiên Cứu R&D & Kiểm Định Chất Lượng (QC/RF)' },
    { maPhongBan: 'PB05', tenPhongBan: 'Ban Tổ Chức Nhân Sự & Đào Tạo Nguồn Nhân Lực VNPT' },
  ]);

  await ChucVu.insertMany([
    { maChucVu: 'CV01', tenChucVu: 'Tổng Giám Đốc Điều Hành (CEO)', phuCap: 18000000 },
    { maChucVu: 'CV02', tenChucVu: 'Giám Đốc Nhà Máy Công Nghệ Cao Hòa Lạc', phuCap: 12000000 },
    { maChucVu: 'CV03', tenChucVu: 'Trưởng Trung Tâm Kho Vận & Chuỗi Cung Ứng', phuCap: 8000000 },
    { maChucVu: 'CV04', tenChucVu: 'Trưởng Ban Tổ Chức Nhân Sự', phuCap: 8000000 },
    { maChucVu: 'CV05', tenChucVu: 'Trưởng Ca Dây Chuyền Điện Tử SMT', phuCap: 5500000 },
    { maChucVu: 'CV06', tenChucVu: 'Kỹ Sư Kiểm Soát Kho Thông Minh & Lô Thiết Bị', phuCap: 4000000 },
    { maChucVu: 'CV07', tenChucVu: 'Kỹ Sư Kiểm Định Quang - Sóng RF (QA/QC)', phuCap: 4500000 },
    { maChucVu: 'CV08', tenChucVu: 'Chuyên Viên Nhân Sự & Tiền Lương (C&B)', phuCap: 3500000 },
  ]);

  const employees = [
    { maNV: 'NV001', hoTen: 'Nguyễn Văn Hùng', soDienThoai: '0911234567', email: 'hung.nv@vnpt.vn', ngaySinh: '1988-05-14', gioiTinh: 'Nam', trinhDo: 'Thạc sĩ Quản lý Chuỗi cung ứng', maPhongBan: 'PB02', maChucVu: 'CV03', ngayVaoLam: '2019-03-15', trangThai: 'Đang làm việc' },
    { maNV: 'NV002', hoTen: 'Trần Thị Thu Thảo', soDienThoai: '0912345678', email: 'thao.ttt@vnpt.vn', ngaySinh: '1990-08-22', gioiTinh: 'Nữ', trinhDo: 'Thạc sĩ Quản trị Nhân lực', maPhongBan: 'PB05', maChucVu: 'CV04', ngayVaoLam: '2020-06-10', trangThai: 'Đang làm việc' },
    { maNV: 'NV003', hoTen: 'Lê Minh Tuấn', soDienThoai: '0913456789', email: 'tuan.lm@vnpt.vn', ngaySinh: '1987-11-03', gioiTinh: 'Nam', trinhDo: 'Kỹ sư Điện tử Viễn thông ĐHBK', maPhongBan: 'PB03', maChucVu: 'CV05', ngayVaoLam: '2018-11-01', trangThai: 'Đang làm việc' },
    { maNV: 'NV004', hoTen: 'Phạm Hoàng Nam', soDienThoai: '0914567890', email: 'nam.ph@vnpt.vn', ngaySinh: '1985-02-19', gioiTinh: 'Nam', trinhDo: 'Tiến sĩ Kỹ thuật Viễn thông', maPhongBan: 'PB03', maChucVu: 'CV02', ngayVaoLam: '2017-02-20', trangThai: 'Đang làm việc' },
    { maNV: 'NV005', hoTen: 'Trịnh Đình Đức', soDienThoai: '0915678901', email: 'duc.td@vnpt.vn', ngaySinh: '1980-01-10', gioiTinh: 'Nam', trinhDo: 'Tiến sĩ Công nghệ Thông tin', maPhongBan: 'PB01', maChucVu: 'CV01', ngayVaoLam: '2016-01-01', trangThai: 'Đang làm việc' },
    { maNV: 'NV006', hoTen: 'Đặng Mai Phương', soDienThoai: '0917654321', email: 'phuong.dm@vnpt.vn', ngaySinh: '1995-09-12', gioiTinh: 'Nữ', trinhDo: 'Kỹ sư Hệ thống Công nghiệp', maPhongBan: 'PB02', maChucVu: 'CV06', ngayVaoLam: '2022-08-15', trangThai: 'Đang làm việc' },
    { maNV: 'NV007', hoTen: 'Vũ Quốc Bảo', soDienThoai: '0916789012', email: 'bao.vq@vnpt.vn', ngaySinh: '1993-04-25', gioiTinh: 'Nam', trinhDo: 'Kỹ sư Quang Điện tử & RF', maPhongBan: 'PB04', maChucVu: 'CV07', ngayVaoLam: '2021-09-05', trangThai: 'Đang làm việc' },
    { maNV: 'NV008', hoTen: 'Hoàng Kim Ngân', soDienThoai: '0918901234', email: 'ngan.hk@vnpt.vn', ngaySinh: '1997-12-08', gioiTinh: 'Nữ', trinhDo: 'Cử nhân Quản trị Nhân sự', maPhongBan: 'PB05', maChucVu: 'CV08', ngayVaoLam: '2023-04-12', trangThai: 'Đang làm việc' },
    { maNV: 'NV009', hoTen: 'Bùi Tuấn Kiệt', soDienThoai: '0919012345', email: 'kiet.bt@vnpt.vn', ngaySinh: '1994-07-30', gioiTinh: 'Nam', trinhDo: 'Kỹ sư Tự động hóa SMT', maPhongBan: 'PB03', maChucVu: 'CV05', ngayVaoLam: '2022-01-10', trangThai: 'Đang làm việc' },
    { maNV: 'NV010', hoTen: 'Ngô Thị Thanh Trúc', soDienThoai: '0910123456', email: 'truc.ntt@vnpt.vn', ngaySinh: '1996-03-18', gioiTinh: 'Nữ', trinhDo: 'Kỹ sư Đo lường Viễn thông', maPhongBan: 'PB04', maChucVu: 'CV07', ngayVaoLam: '2022-10-01', trangThai: 'Đang làm việc' },
  ];
  await NhanVien.insertMany(employees);

  const contracts = [
    { maHopDong: 'HD-VNPT-001', maNV: 'NV001', loaiHopDong: 'Không xác định thời hạn', ngayHieuLuc: '2019-03-15', ngayHetHan: null, mucLuongCoBan: 30000000, trangThai: 'Hiệu lực' },
    { maHopDong: 'HD-VNPT-002', maNV: 'NV002', loaiHopDong: 'Không xác định thời hạn', ngayHieuLuc: '2020-06-10', ngayHetHan: null, mucLuongCoBan: 29000000, trangThai: 'Hiệu lực' },
    { maHopDong: 'HD-VNPT-003', maNV: 'NV003', loaiHopDong: 'Không xác định thời hạn', ngayHieuLuc: '2018-11-01', ngayHetHan: null, mucLuongCoBan: 27000000, trangThai: 'Hiệu lực' },
    { maHopDong: 'HD-VNPT-004', maNV: 'NV004', loaiHopDong: 'Không xác định thời hạn', ngayHieuLuc: '2017-02-20', ngayHetHan: null, mucLuongCoBan: 42000000, trangThai: 'Hiệu lực' },
    { maHopDong: 'HD-VNPT-005', maNV: 'NV005', loaiHopDong: 'Không xác định thời hạn', ngayHieuLuc: '2016-01-01', ngayHetHan: null, mucLuongCoBan: 65000000, trangThai: 'Hiệu lực' },
    { maHopDong: 'HD-VNPT-006', maNV: 'NV006', loaiHopDong: 'Xác định thời hạn 36 tháng', ngayHieuLuc: '2025-08-15', ngayHetHan: '2028-08-15', mucLuongCoBan: 18000000, trangThai: 'Hiệu lực' },
    { maHopDong: 'HD-VNPT-007', maNV: 'NV007', loaiHopDong: 'Không xác định thời hạn', ngayHieuLuc: '2021-09-05', ngayHetHan: null, mucLuongCoBan: 22000000, trangThai: 'Hiệu lực' },
    { maHopDong: 'HD-VNPT-008', maNV: 'NV008', loaiHopDong: 'Xác định thời hạn 36 tháng', ngayHieuLuc: '2025-04-12', ngayHetHan: '2028-04-12', mucLuongCoBan: 16500000, trangThai: 'Hiệu lực' },
    { maHopDong: 'HD-VNPT-009', maNV: 'NV009', loaiHopDong: 'Xác định thời hạn 36 tháng', ngayHieuLuc: '2024-01-10', ngayHetHan: addDaysISO(20), mucLuongCoBan: 21000000, trangThai: 'Hiệu lực' },
    { maHopDong: 'HD-VNPT-010', maNV: 'NV010', loaiHopDong: 'Xác định thời hạn 36 tháng', ngayHieuLuc: '2025-10-01', ngayHetHan: '2028-10-01', mucLuongCoBan: 19500000, trangThai: 'Hiệu lực' },
  ];
  await HopDong.insertMany(contracts);

  const phuCapMap = {
    NV001: 8000000, NV002: 8000000, NV003: 5500000, NV004: 12000000, NV005: 18000000,
    NV006: 4000000, NV007: 4500000, NV008: 3500000, NV009: 5500000, NV010: 4500000,
  };

  const defaultPasswordHash = await bcrypt.hash('123456', 10);
  const bangCongs = [];
  const bangLuongs = [];
  const taiKhoans = [];

  contracts.forEach((c, idx) => {
    const no = String(idx + 1).padStart(2, '0');
    const base = c.mucLuongCoBan;
    const phuCap = phuCapMap[c.maNV] || 0;

    const periods = [
      { thang: '11/2026', ym: '202611', bcStatus: 'DaKhoa', blStatus: 'DaKhoa', ot: idx % 2 === 0 ? 12 : 6, note: 'Chốt công sản xuất & kho vận T11' },
      { thang: '12/2026', ym: '202612', bcStatus: 'Mở', blStatus: 'TamTinh', ot: idx % 3 === 0 ? 10 : 4, note: 'Đang theo dõi ca trực T12' },
    ];

    for (const p of periods) {
      const bcId = `BC-${p.ym}-${no}`;
      const blId = `BL-${p.ym}-${no}`;
      const otPay = Math.round((base / 22 / 8) * 1.5 * p.ot);
      const khauTru = Math.round(base * 0.105);
      const tongThucNhan = base + phuCap + otPay - khauTru;

      bangCongs.push({
        maBangCong: bcId,
        maNV: c.maNV,
        thang: p.thang,
        soNgayCong: 22,
        soGioTangCa: p.ot,
        soNgayNghiPhep: 0,
        trangThai: p.bcStatus,
        lyDoGiaiTrinh: p.note,
      });

      bangLuongs.push({
        maBangLuong: blId,
        maNV: c.maNV,
        maBangCong: bcId,
        maHopDong: c.maHopDong,
        thang: p.thang,
        luongCoBan: base,
        phuCap,
        luongTangCa: otPay,
        khauTru,
        tongThucNhan,
        trangThai: p.blStatus,
      });
    }

    const vaiTro = ['NV001', 'NV002', 'NV004', 'NV005'].includes(c.maNV)
      ? 'QuanLyNhanSu'
      : c.maNV === 'NV008'
        ? 'ChuyenVienNhanSu'
        : 'NhanVien';

    taiKhoans.push({
      maTaiKhoan: `TK${String(idx + 1).padStart(3, '0')}`,
      maNV: c.maNV,
      matKhau: defaultPasswordHash,
      vaiTro,
      trangThai: 'Hoạt động',
      phaiDoiMatKhau: c.maNV === 'NV009',
    });
  });

  await BangCong.insertMany(bangCongs);
  await BangLuong.insertMany(bangLuongs);
  await TaiKhoan.insertMany(taiKhoans);

  // 2. WMS — KHO, LOẠI NVL, NVL, NHÀ CUNG CẤP, SẢN PHẨM
  await Kho.insertMany([
    { maKho: 'KHO-HL01', tenKho: 'Kho Tổng Thiết Bị Viễn Thông KCN Hòa Lạc', diaChi: 'Khu Công Nghệ Cao Hòa Lạc, Thạch Thất, Hà Nội', loaiKho: 'Kho thành phẩm' },
    { maKho: 'KHO-SMT02', tenKho: 'Kho Linh Kiện Bán Dẫn & Quang Điện Tử Cleanroom', diaChi: 'Tổ hợp Nhà máy VNPT Technology Hòa Lạc, Hà Nội', loaiKho: 'Kho NVL' },
    { maKho: 'KHO-MT03', tenKho: 'Kho Trung Chuyển Hạ Tầng Số Miền Trung (Đà Nẵng)', diaChi: 'KCN Hòa Khánh, Liên Chiểu, Đà Nẵng', loaiKho: 'Kho trung chuyển' },
    { maKho: 'KHO-MN04', tenKho: 'Kho Phân Phối Thiết Bị Mạng Miền Nam (TP.HCM)', diaChi: 'Khu Công Nghệ Cao Quận 9, TP. Thủ Đức, TP.HCM', loaiKho: 'Kho thành phẩm' },
  ]);

  await LoaiNVL.insertMany([
    { maLoaiNVL: 'LNVL01', tenLoaiNVL: 'Vi Mạch Bán Dẫn & Chipset SoC', ghiChu: 'Chip xử lý Wi-Fi 6, GPON SoC, RAM DDR4, Flash NAND' },
    { maLoaiNVL: 'LNVL02', tenLoaiNVL: 'Linh Kiện Quang Điện Tử & Sóng RF', ghiChu: 'Module thu phát quang BOSA GPON/XGS-PON, Chip 5G RF, Ăng-ten MIMO' },
    { maLoaiNVL: 'LNVL03', tenLoaiNVL: 'Bo Mạch In PCB & Linh Kiện Dán SMD', ghiChu: 'Bảng mạch PCB 4-8 lớp mạ vàng ENIG, tụ rắn, IC nguồn' },
    { maLoaiNVL: 'LNVL04', tenLoaiNVL: 'Vỏ Thiết Bị & Tản Nhiệt Công Nghiệp', ghiChu: 'Vỏ nhựa ABS chống cháy UL94-V0, đế tản nhiệt nhôm đúc' },
    { maLoaiNVL: 'LNVL05', tenLoaiNVL: 'Phụ Kiện Nguồn & Cáp Quang Đấu Nối', ghiChu: 'Adapter 12V DC chuẩn CE, dây nhảy quang SC/APC, cáp LAN Cat6' },
    { maLoaiNVL: 'LNVL06', tenLoaiNVL: 'Bao Bì Chống Tĩnh Điện & Tem Định Danh', ghiChu: 'Túi ESD chống tĩnh điện, hộp carton VNPT, tem MAC/Serial/QR' },
  ]);

  await NguyenVatLieu.insertMany([
    { maNVL: 'NVL001', maLoaiNVL: 'LNVL01', tenNVL: 'Chipset SoC Wi-Fi 6 Dual-Band Qualcomm IPQ5018', donVi: 'Chip', ghiChu: 'Bảo quản tủ hút ẩm ESD < 10% RH (MSL-3)', hanSuDung: '24 tháng' },
    { maNVL: 'NVL002', maLoaiNVL: 'LNVL02', tenNVL: 'Module Thu Phát Quang GPON BOSA Class B+ 2.5G', donVi: 'Cái', ghiChu: 'Đầu quang Laser chuẩn ITU-T G.984.2', hanSuDung: '24 tháng' },
    { maNVL: 'NVL003', maLoaiNVL: 'LNVL03', tenNVL: 'Bo Mạch In PCB 6 Lớp Mạ Vàng ENIG iGate Series', donVi: 'Tấm', ghiChu: 'Chống nhiễu điện từ EMI cao tần', hanSuDung: '36 tháng' },
    { maNVL: 'NVL004', maLoaiNVL: 'LNVL01', tenNVL: 'Bộ Nhớ NAND Flash 512MB & DDR4 1GB Kioxia', donVi: 'Bộ', ghiChu: 'Lưu trữ hệ điều hành nhúng VNPT ONE OS', hanSuDung: '36 tháng' },
    { maNVL: 'NVL005', maLoaiNVL: 'LNVL02', tenNVL: 'Cụm Ăng-ten Ngầm MU-MIMO 5dBi Băng Tần Kép', donVi: 'Cụm', ghiChu: 'Tối ưu phủ sóng xuyên tường chuẩn Wi-Fi 6', hanSuDung: '36 tháng' },
    { maNVL: 'NVL006', maLoaiNVL: 'LNVL03', tenNVL: 'Cuộn Linh Kiện Dán SMD (IC Nguồn, Tụ Rắn, Điện Trở)', donVi: 'Cuộn', ghiChu: '1 Cuộn = 4.000 linh kiện nạp máy gắp SMT', hanSuDung: '18 tháng' },
    { maNVL: 'NVL007', maLoaiNVL: 'LNVL04', tenNVL: 'Bộ Vỏ Nhựa ABS Trắng Sapphire Chống Cháy UL94-V0', donVi: 'Bộ', ghiChu: 'Thiết kế khí động học tản nhiệt khe xanh VNPT', hanSuDung: '48 tháng' },
    { maNVL: 'NVL008', maLoaiNVL: 'LNVL05', tenNVL: 'Bộ Nguồn Switching Adapter 12V - 1.5A Chuẩn DoE VI', donVi: 'Cái', ghiChu: 'Tích hợp chống sét lan truyền 4kV', hanSuDung: '36 tháng' },
    { maNVL: 'NVL009', maLoaiNVL: 'LNVL02', tenNVL: 'Modem Chipset 5G NR Sub-6GHz MediaTek T750', donVi: 'Chip', ghiChu: 'Dùng cho dòng thiết bị 5G CPE Outdoor VNPT', hanSuDung: '24 tháng' },
    { maNVL: 'NVL010', maLoaiNVL: 'LNVL06', tenNVL: 'Bộ Hộp Đóng Gói ESD, Sách HDSD & Tem QR MAC/Serial', donVi: 'Bộ', ghiChu: 'Đồng bộ mã định danh lên hệ thống ONE Telco', hanSuDung: '36 tháng' },
  ]);

  await NhaCungCap.insertMany([
    { maNCC: 'NCC001', tenNCC: 'Qualcomm Technologies International (Singapore Hub)', maSoThue: '9901002345', diaChi: '6 Serangoon North Ave 5, Singapore / VP Hà Nội', soDienThoai: '02439448899', email: 'vietnam.supply@qualcomm.com' },
    { maNCC: 'NCC002', tenNCC: 'Sumitomo Electric Optoelectronics Vietnam', maSoThue: '0102345678', diaChi: 'KCN Thăng Long, Đông Anh, Hà Nội', soDienThoai: '02438811223', email: 'bosa.sales@sumitomo-electric.vn' },
    { maNCC: 'NCC003', tenNCC: 'Công Ty TNHH Điện Tử Meiko Việt Nam (PCB Factory)', maSoThue: '0500556677', diaChi: 'KCN Thạch Thất - Quốc Oai, Hà Nội', soDienThoai: '02433689900', email: 'pcb.order@meiko-elec.com.vn' },
    { maNCC: 'NCC004', tenNCC: 'Samsung Electro-Mechanics Việt Nam (SEMV)', maSoThue: '4601122334', diaChi: 'KCN Yên Bình, TP. Phổ Yên, Thái Nguyên', soDienThoai: '02083579999', email: 'smd.partner@samsung.com' },
    { maNCC: 'NCC005', tenNCC: 'Foxconn Interconnect Technology Bắc Ninh', maSoThue: '2300889900', diaChi: 'KCN Quế Võ, TP. Bắc Ninh, Bắc Ninh', soDienThoai: '02223634567', email: 'rf.antenna@fit-foxconn.com' },
    { maNCC: 'NCC006', tenNCC: 'Công Ty Cổ Phần Nhựa Kỹ Thuật Cao An Phát Holdings', maSoThue: '0800377991', diaChi: 'KCN Nam Sách, TP. Hải Dương, Hải Dương', soDienThoai: '02203755999', email: 'industrial@anphatholdings.vn' },
    { maNCC: 'NCC007', tenNCC: 'Delta Electronics Power Supply Vietnam', maSoThue: '2300991122', diaChi: 'KCN Yên Phong, Bắc Ninh', soDienThoai: '02223699888', email: 'power.oem@deltaww.com' },
    { maNCC: 'NCC008', tenNCC: 'Công Ty Cổ Phần In & Bao Bì Công Nghệ Cao Bưu Điện', maSoThue: '0100686868', diaChi: 'Số 564 Nguyễn Văn Cừ, Long Biên, Hà Nội', soDienThoai: '02438271188', email: 'packaging@ptp.vnpt.vn' },
  ]);

  await SanPham.insertMany([
    { maSanPham: 'SP001', tenSanPham: 'Modem Quang GPON ONT iGate GW040-H', donViTinh: 'Thiết bị', donGia: 850000, trangThai: 'Đang kinh doanh', ghiChu: 'Chuẩn GPON 2.5Gbps, 4 cổng GE, Wi-Fi băng tần kép AC1200', hanSuDung: '2029-06-30' },
    { maSanPham: 'SP002', tenSanPham: 'Thiết Bị Mesh Wi-Fi 6 iGate EW12ST', donViTinh: 'Thiết bị', donGia: 1150000, trangThai: 'Đang kinh doanh', ghiChu: 'Wi-Fi 6 AX1800, Seamless Roaming phủ sóng toàn diện', hanSuDung: '2029-12-31' },
    { maSanPham: 'SP003', tenSanPham: 'Bộ Phát Wi-Fi 6 Cao Cấp iGate EW30SX', donViTinh: 'Thiết bị', donGia: 1650000, trangThai: 'Đang kinh doanh', ghiChu: 'Wi-Fi 6 AX3000 băng thông 160MHz, chịu tải 128 thiết bị', hanSuDung: '2029-12-31' },
    { maSanPham: 'SP004', tenSanPham: 'Đầu Thu Truyền Hình Thông Minh MyTV SmartBox 2', donViTinh: 'Bộ', donGia: 1290000, trangThai: 'Đang kinh doanh', ghiChu: 'Android TV 4K HDR10+, điều khiển giọng nói tiếng Việt', hanSuDung: '2029-09-30' },
    { maSanPham: 'SP005', tenSanPham: 'Thiết Bị Định Tuyến 5G CPE Outdoor VNPT iGate', donViTinh: 'Thiết bị', donGia: 4850000, trangThai: 'Đang kinh doanh', ghiChu: 'Thu sóng 5G Sub-6GHz chuẩn IP67 ngoài trời', hanSuDung: '2030-06-30' },
    { maSanPham: 'SP006', tenSanPham: 'Thiết Bị Giám Sát Hành Trình IoT VNPT SmartMotor', donViTinh: 'Bộ', donGia: 1450000, trangThai: 'Đang kinh doanh', ghiChu: 'Định vị GPS/4G LTE đạt quy chuẩn Bộ GTVT & Bộ TT&TT', hanSuDung: '2029-06-30' },
    { maSanPham: 'SP007', tenSanPham: 'Module Quang Công Nghiệp SFP+ 10Gbps Transceiver', donViTinh: 'Cái', donGia: 980000, trangThai: 'Đang kinh doanh', ghiChu: 'Single-mode 1310nm khoảng cách 10km cho trạm BTS VinaPhone', hanSuDung: '2030-12-31' },
    { maSanPham: 'SP008', tenSanPham: 'Bộ Chuyển Mạch Quang Managed Switch VNPT 8-Port', donViTinh: 'Thiết bị', donGia: 3450000, trangThai: 'Đang kinh doanh', ghiChu: '8 cổng GE PoE+ & 2 cổng Uplink SFP+ 10G SmartCity', hanSuDung: '2030-12-31' },
  ]);

  // Dynamic dates relative to today so FEFO & alerts always look alive!
  await TonKho.insertMany([
    { maTonKho: 'LOT-NVL-QCOM-2611', tenTonKho: 'Lô Chipset Wi-Fi 6 Qualcomm IPQ5018 (Tray ESD)', maKho: 'KHO-SMT02', maNVL: 'NVL001', ngaySanXuat: addDaysISO(-45), hanSuDung: addDaysISO(650), soLuongNhap: 12000, soLuongTonHienTai: 6500, dungTichDonVi: 1, donViDoLuong: 'chip', soLuongDongGoi: 1, tongDungTichQuyDoi: 6500, trangThaiHSD: 'Còn hạn', trangThaiChatLuong: 'Đạt', trangThai: 'Còn hạn', ghiChu: 'Bảo quản tủ khô nitơ Cleanroom Hòa Lạc' },
    { maTonKho: 'LOT-NVL-BOSA-2611', tenTonKho: 'Lô Module Quang GPON BOSA Class B+ Sumitomo', maKho: 'KHO-SMT02', maNVL: 'NVL002', ngaySanXuat: addDaysISO(-60), hanSuDung: addDaysISO(18), soLuongNhap: 10000, soLuongTonHienTai: 5000, dungTichDonVi: 1, donViDoLuong: 'cái', soLuongDongGoi: 1, tongDungTichQuyDoi: 5000, trangThaiHSD: 'Sắp hết hạn', trangThaiChatLuong: 'Đạt', trangThai: 'Ưu tiên xuất FEFO', ghiChu: 'Sắp đến hạn tái kiểm định bước sóng Laser (FEFO)' },
    { maTonKho: 'LOT-NVL-PCB-2612', tenTonKho: 'Lô Bo Mạch PCB 6 Lớp Mạ Vàng ENIG iGate', maKho: 'KHO-SMT02', maNVL: 'NVL003', ngaySanXuat: addDaysISO(-20), hanSuDung: addDaysISO(900), soLuongNhap: 15000, soLuongTonHienTai: 10000, dungTichDonVi: 1, donViDoLuong: 'tấm', soLuongDongGoi: 1, tongDungTichQuyDoi: 10000, trangThaiHSD: 'Còn hạn', trangThaiChatLuong: 'Đạt', trangThai: 'Còn hạn', ghiChu: 'Đóng gói hút chân không chống oxy hóa' },
    { maTonKho: 'LOT-NVL-5GT750-LOW', tenTonKho: 'Lô Chipset Modem 5G NR MediaTek T750', maKho: 'KHO-SMT02', maNVL: 'NVL009', ngaySanXuat: addDaysISO(-50), hanSuDung: addDaysISO(540), soLuongNhap: 1000, soLuongTonHienTai: 180, dungTichDonVi: 1, donViDoLuong: 'chip', soLuongDongGoi: 1, tongDungTichQuyDoi: 180, trangThaiHSD: 'Còn hạn', trangThaiChatLuong: 'Đạt', trangThai: 'Tồn kho thấp', ghiChu: 'Cảnh báo tồn kho dưới định mức an toàn' },
    { maTonKho: 'LOT-NVL-PSU-2612', tenTonKho: 'Lô Bộ Nguồn Switching Adapter 12V-1.5A Delta', maKho: 'KHO-HL01', maNVL: 'NVL008', ngaySanXuat: addDaysISO(-15), hanSuDung: addDaysISO(1020), soLuongNhap: 6000, soLuongTonHienTai: 5400, dungTichDonVi: 1, donViDoLuong: 'cái', soLuongDongGoi: 1, tongDungTichQuyDoi: 5400, trangThaiHSD: 'Còn hạn', trangThaiChatLuong: 'Đạt', trangThai: 'Còn hạn', ghiChu: 'Đạt chuẩn chống sét lan truyền 4kV' },
    { maTonKho: 'LOT-NVL-ABS-2611', tenTonKho: 'Lô Vỏ Nhựa ABS Trắng Sapphire Chống Cháy UL94', maKho: 'KHO-HL01', maNVL: 'NVL007', ngaySanXuat: addDaysISO(-35), hanSuDung: addDaysISO(1200), soLuongNhap: 8000, soLuongTonHienTai: 4200, dungTichDonVi: 1, donViDoLuong: 'bộ', soLuongDongGoi: 1, tongDungTichQuyDoi: 4200, trangThaiHSD: 'Còn hạn', trangThaiChatLuong: 'Đạt', trangThai: 'Còn hạn', ghiChu: 'In logo VNPT xanh Sapphire kháng UV' },

    { maTonKho: 'LOT-SP-GW040-FEFO', tenTonKho: 'Lô Modem Quang GPON ONT iGate GW040-H (Đợt Cũ Q1)', maKho: 'KHO-HL01', maSP: 'SP001', maSanPham: 'SP001', ngaySanXuat: addDaysISO(-340), hanSuDung: addDaysISO(12), soLuongNhap: 2000, soLuongTonHienTai: 320, dungTichDonVi: 1, donViDoLuong: 'thiết bị', soLuongDongGoi: 1, tongDungTichQuyDoi: 320, trangThaiHSD: 'Sắp hết hạn', trangThaiChatLuong: 'Đạt', trangThai: 'Ưu tiên xuất FEFO', ghiChu: 'Ưu tiên xuất cấp phát trước hạn kiểm định gốc (FEFO)' },
    { maTonKho: 'LOT-SP-GW040-2611', tenTonKho: 'Lô Modem Quang GPON ONT iGate GW040-H (Batch Q4)', maKho: 'KHO-HL01', maSP: 'SP001', maSanPham: 'SP001', ngaySanXuat: addDaysISO(-20), hanSuDung: addDaysISO(1070), soLuongNhap: 4985, soLuongTonHienTai: 3785, dungTichDonVi: 1, donViDoLuong: 'thiết bị', soLuongDongGoi: 1, tongDungTichQuyDoi: 3785, trangThaiHSD: 'Còn hạn', trangThaiChatLuong: 'Đạt', trangThai: 'Còn hạn', ghiChu: 'Sản xuất tại Nhà máy Hòa Lạc theo LSX-HL-001' },
    { maTonKho: 'LOT-SP-EW12-2612', tenTonKho: 'Lô Thiết Bị Mesh Wi-Fi 6 iGate EW12ST (Batch Q4)', maKho: 'KHO-HL01', maSP: 'SP002', maSanPham: 'SP002', ngaySanXuat: addDaysISO(-14), hanSuDung: addDaysISO(1080), soLuongNhap: 3490, soLuongTonHienTai: 2690, dungTichDonVi: 1, donViDoLuong: 'thiết bị', soLuongDongGoi: 1, tongDungTichQuyDoi: 2690, trangThaiHSD: 'Còn hạn', trangThaiChatLuong: 'Đạt', trangThai: 'Còn hạn', ghiChu: 'Sản xuất theo LSX-HL-002' },
    { maTonKho: 'LOT-SP-EW30-MT03', tenTonKho: 'Lô Bộ Phát Wi-Fi 6 AX3000 iGate EW30SX (Kho Đà Nẵng)', maKho: 'KHO-MT03', maSP: 'SP003', maSanPham: 'SP003', ngaySanXuat: addDaysISO(-90), hanSuDung: addDaysISO(28), soLuongNhap: 1200, soLuongTonHienTai: 240, dungTichDonVi: 1, donViDoLuong: 'thiết bị', soLuongDongGoi: 1, tongDungTichQuyDoi: 240, trangThaiHSD: 'Sắp hết hạn', trangThaiChatLuong: 'Đạt', trangThai: 'Ưu tiên xuất FEFO', ghiChu: 'Tồn thấp & ưu tiên xuất điều chuyển miền Trung' },
    { maTonKho: 'LOT-SP-SFP10G-MN04', tenTonKho: 'Lô Module Quang SFP+ 10Gbps Trạm BTS (Kho TP.HCM)', maKho: 'KHO-MN04', maSP: 'SP007', maSanPham: 'SP007', ngaySanXuat: addDaysISO(-55), hanSuDung: addDaysISO(1250), soLuongNhap: 3000, soLuongTonHienTai: 2450, dungTichDonVi: 1, donViDoLuong: 'cái', soLuongDongGoi: 1, tongDungTichQuyDoi: 2450, trangThaiHSD: 'Còn hạn', trangThaiChatLuong: 'Đạt', trangThai: 'Còn hạn', ghiChu: 'Dự phòng nâng cấp trạm BTS VinaPhone miền Nam' },
    { maTonKho: 'LOT-SP-5GCPE-LOW', tenTonKho: 'Lô Thiết Bị Định Tuyến 5G CPE Outdoor VNPT', maKho: 'KHO-HL01', maSP: 'SP005', maSanPham: 'SP005', ngaySanXuat: addDaysISO(-30), hanSuDung: addDaysISO(1300), soLuongNhap: 500, soLuongTonHienTai: 95, dungTichDonVi: 1, donViDoLuong: 'thiết bị', soLuongDongGoi: 1, tongDungTichQuyDoi: 95, trangThaiHSD: 'Còn hạn', trangThaiChatLuong: 'Đạt', trangThai: 'Tồn kho thấp', ghiChu: 'Cảnh báo tồn thấp - đang sản xuất bổ sung LSX-HL-005' },
  ]);

  await PhieuNhapNVL.insertMany([
    {
      maPhieuNhapNVL: 'PNNVL-20261120-01', maNCC: 'NCC001', maNVTao: 'NV001', maNVNhan: 'NV006',
      ngayNhap: addDaysISO(-30), trangThai: 'Hoàn thành',
      ghiChu: 'Nhập 12.000 Chipset SoC Wi-Fi 6 Qualcomm IPQ5018 chuẩn phòng sạch ESD',
      chiTiets: [{ maTonKho: 'LOT-NVL-QCOM-2611', soLuong: 12000, donGia: 185000, thanhTien: 2220000000, ngaySanXuat: addDaysISO(-45), hanSuDung: addDaysISO(650), ghiChu: 'Đạt chứng nhận CO/CQ Qualcomm' }],
    },
    {
      maPhieuNhapNVL: 'PNNVL-20261122-02', maNCC: 'NCC002', maNVTao: 'NV001', maNVNhan: 'NV006',
      ngayNhap: addDaysISO(-25), trangThai: 'Hoàn thành',
      ghiChu: 'Nhập 10.000 Module Quang GPON BOSA Class B+ từ Sumitomo Electric',
      chiTiets: [{ maTonKho: 'LOT-NVL-BOSA-2611', soLuong: 10000, donGia: 145000, thanhTien: 1450000000, ngaySanXuat: addDaysISO(-60), hanSuDung: addDaysISO(18), ghiChu: 'Đo kiểm bước sóng quang đạt 100%' }],
    },
    {
      maPhieuNhapNVL: 'PNNVL-20261202-03', maNCC: 'NCC003', maNVTao: 'NV006', maNVNhan: 'NV001',
      ngayNhap: addDaysISO(-12), trangThai: 'Hoàn thành',
      ghiChu: 'Nhập 15.000 Bo mạch in PCB 6 lớp mạ vàng ENIG từ Meiko Thạch Thất',
      chiTiets: [{ maTonKho: 'LOT-NVL-PCB-2612', soLuong: 15000, donGia: 68000, thanhTien: 1020000000, ngaySanXuat: addDaysISO(-20), hanSuDung: addDaysISO(900), ghiChu: 'PCB 6 lớp chuẩn RoHS' }],
    },
    {
      maPhieuNhapNVL: 'PNNVL-20261213-04', maNCC: 'NCC007', maNVTao: 'NV006', maNVNhan: 'NV001',
      ngayNhap: addDaysISO(-2), trangThai: 'Đã duyệt',
      ghiChu: 'Nhập bổ sung 6.000 Bộ nguồn Adapter 12V-1.5A chống sét Delta Electronics',
      chiTiets: [{ maTonKho: 'LOT-NVL-PSU-2612', soLuong: 6000, donGia: 52000, thanhTien: 312000000, ngaySanXuat: addDaysISO(-15), hanSuDung: addDaysISO(1020), ghiChu: 'Chờ xác nhận xếp kệ KHO-HL01' }],
    },
  ]);

  await PhieuNhapSP.insertMany([
    {
      maPhieuNhapSP: 'PNSP-20261130-01', maXuong: 'NM-HOALAC-SMT1', maNVTao: 'NV006', maNVNhan: 'NV001',
      ngayNhap: addDaysISO(-20), trangThai: 'Hoàn thành',
      ghiChu: 'Tiếp nhận 4.985 Modem Quang GPON ONT iGate GW040-H từ Nhà máy Hòa Lạc',
      maPhieuYCXSP: 'YCXSP-001',
      chiTiets: [{ maSP: 'SP001', maSanPham: 'SP001', maTonKho: 'LOT-SP-GW040-2611', soLuong: 4985, soLuongNhap: 4985, ngaySanXuat: addDaysISO(-20), hanSuDung: addDaysISO(1070), ghiChu: 'Nhập Kho Tổng Hòa Lạc' }],
    },
    {
      maPhieuNhapSP: 'PNSP-20261205-02', maXuong: 'NM-HOALAC-SMT2', maNVTao: 'NV006', maNVNhan: 'NV001',
      ngayNhap: addDaysISO(-14), trangThai: 'Hoàn thành',
      ghiChu: 'Tiếp nhận 3.490 Thiết bị Mesh Wi-Fi 6 iGate EW12ST nhập Kho Tổng',
      maPhieuYCXSP: 'YCXSP-002',
      chiTiets: [{ maSP: 'SP002', maSanPham: 'SP002', maTonKho: 'LOT-SP-EW12-2612', soLuong: 3490, soLuongNhap: 3490, ngaySanXuat: addDaysISO(-14), hanSuDung: addDaysISO(1080), ghiChu: 'Nhập Kho Tổng Hòa Lạc' }],
    },
  ]);

  await PhieuXuatNVL.insertMany([
    {
      maPhieuXuatNVL: 'PXNVL-20261125-01', maXuong: 'Dây chuyền SMT Line 1 - Hòa Lạc', maNVTao: 'NV001', maNVNhan: 'NV003',
      ngayXuat: addDaysISO(-22), trangThai: 'Hoàn thành', ghiChu: 'Xuất 5.000 BOSA Quang & 5.000 PCB 6 lớp cho LSX-HL-001', maPhieuYeuCauNVL: 'YCNVL-001',
      chiTiets: [{ maTonKho: 'LOT-NVL-BOSA-2611', soLuong: 5000 }, { maTonKho: 'LOT-NVL-PCB-2612', soLuong: 5000 }],
    },
    {
      maPhieuXuatNVL: 'PXNVL-20261201-02', maXuong: 'Dây chuyền SMT Line 2 - Hòa Lạc', maNVTao: 'NV006', maNVNhan: 'NV003',
      ngayXuat: addDaysISO(-16), trangThai: 'Hoàn thành', ghiChu: 'Xuất 3.500 Chipset Qualcomm Wi-Fi 6 cho LSX-HL-002', maPhieuYeuCauNVL: 'YCNVL-002',
      chiTiets: [{ maTonKho: 'LOT-NVL-QCOM-2611', soLuong: 3500 }],
    },
    {
      maPhieuXuatNVL: 'PXNVL-20261210-03', maXuong: 'Dây chuyền SMT Line 2 - Hòa Lạc', maNVTao: 'NV006', maNVNhan: 'NV009',
      ngayXuat: addDaysISO(-7), trangThai: 'Hoàn thành', ghiChu: 'Xuất 2.000 Chipset Qualcomm & Vỏ ABS cho LSX-HL-004', maPhieuYeuCauNVL: 'YCNVL-003',
      chiTiets: [{ maTonKho: 'LOT-NVL-QCOM-2611', soLuong: 2000 }, { maTonKho: 'LOT-NVL-ABS-2611', soLuong: 2000 }],
    },
  ]);

  await PhieuXuatSP.insertMany([
    {
      maPhieuXuatSP: 'PXSP-20261203-01', donViNhan: 'VNPT Hà Nội (Trung tâm Kinh doanh & Hạ tầng)', maNVTao: 'NV001',
      ngayXuat: addDaysISO(-15), trangThai: 'Hoàn thành', ghiChu: 'Cấp phát 1.200 Modem Quang GPON ONT iGate GW040-H',
      chiTiets: [{ maTonKho: 'LOT-SP-GW040-2611', soLuong: 1200, ghiChu: 'Đã quét Serial/MAC bàn giao VNPT Hà Nội' }],
    },
    {
      maPhieuXuatSP: 'PXSP-20261208-02', donViNhan: 'VNPT TP. Hồ Chí Minh', maNVTao: 'NV001',
      ngayXuat: addDaysISO(-9), trangThai: 'Hoàn thành', ghiChu: 'Cấp phát 800 bộ Mesh Wi-Fi 6 iGate EW12ST',
      chiTiets: [{ maTonKho: 'LOT-SP-EW12-2612', soLuong: 800, ghiChu: 'Vận chuyển tuyến Bắc - Nam về Kho Quận 9' }],
    },
    {
      maPhieuXuatSP: 'PXSP-20261213-03', donViNhan: 'Tổng Công Ty Hạ Tầng Mạng VNPT-Net', maNVTao: 'NV006',
      ngayXuat: addDaysISO(-3), trangThai: 'Đã duyệt', ghiChu: 'Điều chuyển 550 Module Quang SFP+ 10Gbps nâng cấp BTS 5G',
      chiTiets: [{ maTonKho: 'LOT-SP-SFP10G-MN04', soLuong: 550, ghiChu: 'Chờ xuất kho bàn giao VNPT-Net' }],
    },
    {
      maPhieuXuatSP: 'PXSP-20261214-04', donViNhan: 'VNPT Đà Nẵng', maNVTao: 'NV006',
      ngayXuat: todayISO(), trangThai: 'Chờ duyệt', ghiChu: 'Đề nghị xuất 320 Modem ONT GW040-H theo lô ưu tiên FEFO',
      chiTiets: [{ maTonKho: 'LOT-SP-GW040-FEFO', soLuong: 320, ghiChu: 'Tự động đề xuất lô ưu tiên FEFO' }],
    },
  ]);

  await DeNghiBoSungSanPham.insertMany([
    { maDeNghi: 'DN-VNPT-001', maSanPham: 'SP005', maKho: 'KHO-HL01', soLuong: 800, ngayDeNghi: addDaysISO(-6), ngayCanHang: addDaysISO(6), trangThai: 'DangSanXuat', maNV: 'NV001', ghiChu: 'Tồn kho 5G CPE Outdoor dưới mức an toàn - đã mở LSX-HL-005' },
    { maDeNghi: 'DN-VNPT-002', maSanPham: 'SP003', maKho: 'KHO-MT03', soLuong: 2000, ngayDeNghi: addDaysISO(-8), ngayCanHang: addDaysISO(4), trangThai: 'DangSanXuat', maNV: 'NV006', ghiChu: 'Bổ sung Wi-Fi 6 AX3000 miền Trung - đã mở LSX-HL-004' },
    { maDeNghi: 'DN-VNPT-003', maSanPham: 'SP008', maKho: 'KHO-HL01', soLuong: 1500, ngayDeNghi: todayISO(), ngayCanHang: addDaysISO(14), trangThai: 'ChoDuyet', maNV: 'NV001', ghiChu: 'Đề nghị SX Switch Quang Managed 8-Port cho dự án SmartCity Q1/2027' },
  ]);

  // 3. MES — SẢN XUẤT
  await LenhSanXuat.insertMany([
    { maLenh: 'LSX-HL-001', maNhanVien: 'NV003', tenLenh: 'Lệnh SX Lô 5.000 Modem Quang GPON ONT iGate GW040-H (Đợt 1)', ngayTaoLenh: addDaysISO(-24), trangThai: 'Hoàn thành', chiTiets: [{ maSanPham: 'SP001', soLuong: 5000, ghiChu: 'Firmware ONE Telco v4.8' }] },
    { maLenh: 'LSX-HL-002', maNhanVien: 'NV003', tenLenh: 'Lệnh SX Lô 3.500 Thiết bị Mesh Wi-Fi 6 iGate EW12ST', ngayTaoLenh: addDaysISO(-18), trangThai: 'Hoàn thành', chiTiets: [{ maSanPham: 'SP002', soLuong: 3500, ghiChu: 'Đóng gói thuê bao FiberVNN' }] },
    { maLenh: 'LSX-HL-003', maNhanVien: 'NV009', tenLenh: 'Lệnh SX Lô 2.500 Đầu thu truyền hình MyTV SmartBox 2 4K', ngayTaoLenh: addDaysISO(-13), trangThai: 'Hoàn thành', chiTiets: [{ maSanPham: 'SP004', soLuong: 2500, ghiChu: 'Tích hợp MyTV 4K Voice' }] },
    { maLenh: 'LSX-HL-004', maNhanVien: 'NV003', tenLenh: 'Lệnh SX Lô 2.000 Bộ phát Wi-Fi 6 AX3000 iGate EW30SX', ngayTaoLenh: addDaysISO(-7), trangThai: 'Đang thực hiện', chiTiets: [{ maSanPham: 'SP003', soLuong: 2000, ghiChu: 'SMT Line 2 - Hòa Lạc' }] },
    { maLenh: 'LSX-HL-005', maNhanVien: 'NV009', tenLenh: 'Lệnh SX Lô 800 Thiết bị Định tuyến 5G CPE Outdoor', ngayTaoLenh: addDaysISO(-4), trangThai: 'Đang thực hiện', chiTiets: [{ maSanPham: 'SP005', soLuong: 800, ghiChu: 'Kiểm định IP67 & 5G Sub-6GHz' }] },
    { maLenh: 'LSX-HL-006', maNhanVien: 'NV004', tenLenh: 'Lệnh SX Lô 1.500 Switch Quang Managed 8-Port SmartCity', ngayTaoLenh: todayISO(), trangThai: 'Chờ duyệt', chiTiets: [{ maSanPham: 'SP008', soLuong: 1500, ghiChu: 'Dự án đô thị thông minh' }] },
  ]);

  await CongDoan.insertMany([
    { maCongDoan: 'CD001', maLenh: 'LSX-HL-001', maNhanVien: 'NV003', tenLenh: 'Kiểm tra linh kiện & PCB đầu vào (IQC)', nhanCong: 4, ngayBatDau: addDaysISO(-24), ngayKetThuc: addDaysISO(-24), chiPhi: 8500000, thanhPham: 'Bộ Linh Kiện & PCB GW040-H Đạt Chuẩn', soLuongThanhPham: 5000, khau: 1, trangThai: 'Hoàn thành' },
    { maCongDoan: 'CD002', maLenh: 'LSX-HL-001', maNhanVien: 'NV003', tenLenh: 'Gắn linh kiện bề mặt tự động (SMT)', nhanCong: 6, ngayBatDau: addDaysISO(-23), ngayKetThuc: addDaysISO(-22), chiPhi: 24000000, thanhPham: 'Bo Mạch PCBA ONT GW040-H', soLuongThanhPham: 5000, khau: 2, trangThai: 'Hoàn thành' },
    { maCongDoan: 'CD003', maLenh: 'LSX-HL-001', maNhanVien: 'NV009', tenLenh: 'Hàn đối lưu Reflow & Kiểm tra quang học AOI', nhanCong: 5, ngayBatDau: addDaysISO(-22), ngayKetThuc: addDaysISO(-21), chiPhi: 18000000, thanhPham: 'Bo Mạch PCBA Đạt Chuẩn AOI', soLuongThanhPham: 5000, khau: 3, trangThai: 'Hoàn thành' },
    { maCongDoan: 'CD004', maLenh: 'LSX-HL-001', maNhanVien: 'NV007', tenLenh: 'Nạp Firmware VNPT OS & Hiệu chuẩn quang BOSA', nhanCong: 6, ngayBatDau: addDaysISO(-21), ngayKetThuc: addDaysISO(-20), chiPhi: 21000000, thanhPham: 'Module Quang GPON Đã Hiệu Chuẩn', soLuongThanhPham: 5000, khau: 4, trangThai: 'Hoàn thành' },
    { maCongDoan: 'CD005', maLenh: 'LSX-HL-001', maNhanVien: 'NV007', tenLenh: 'Lắp ráp vỏ thiết bị & Đo kiểm Burn-in 24h', nhanCong: 8, ngayBatDau: addDaysISO(-20), ngayKetThuc: addDaysISO(-19), chiPhi: 19500000, thanhPham: 'Modem ONT GW040-H Đạt Burn-in', soLuongThanhPham: 4985, khau: 5, trangThai: 'Hoàn thành' },
    { maCongDoan: 'CD006', maLenh: 'LSX-HL-001', maNhanVien: 'NV003', tenLenh: 'Đóng gói ESD, Dán tem MAC/Serial & Niêm phong', nhanCong: 6, ngayBatDau: addDaysISO(-19), ngayKetThuc: addDaysISO(-19), chiPhi: 11000000, thanhPham: 'Thùng Thành Phẩm ONT iGate GW040-H', soLuongThanhPham: 4985, khau: 6, trangThai: 'Hoàn thành' },

    { maCongDoan: 'CD007', maLenh: 'LSX-HL-002', maNhanVien: 'NV003', tenLenh: 'Gắn linh kiện SMT & Kiểm tra quang học AOI', nhanCong: 6, ngayBatDau: addDaysISO(-18), ngayKetThuc: addDaysISO(-16), chiPhi: 26000000, thanhPham: 'Bo Mạch PCBA Mesh Wi-Fi 6 EW12ST', soLuongThanhPham: 3500, khau: 1, trangThai: 'Hoàn thành' },
    { maCongDoan: 'CD008', maLenh: 'LSX-HL-002', maNhanVien: 'NV007', tenLenh: 'Nạp Firmware Mesh OS, Hiệu chuẩn RF & Đóng gói', nhanCong: 8, ngayBatDau: addDaysISO(-16), ngayKetThuc: addDaysISO(-14), chiPhi: 22000000, thanhPham: 'Thiết Bị Mesh Wi-Fi 6 Hoàn Chỉnh', soLuongThanhPham: 3490, khau: 2, trangThai: 'Hoàn thành' },

    { maCongDoan: 'CD009', maLenh: 'LSX-HL-003', maNhanVien: 'NV009', tenLenh: 'Gắn chip SMT & Hàn Reflow bo mạch SmartBox 2', nhanCong: 5, ngayBatDau: addDaysISO(-13), ngayKetThuc: addDaysISO(-11), chiPhi: 19000000, thanhPham: 'Bo Mạch PCBA MyTV SmartBox 2', soLuongThanhPham: 2500, khau: 1, trangThai: 'Hoàn thành' },
    { maCongDoan: 'CD010', maLenh: 'LSX-HL-003', maNhanVien: 'NV010', tenLenh: 'Cài đặt Android TV MyTV, Test HDMI 4K & Đóng hộp', nhanCong: 7, ngayBatDau: addDaysISO(-11), ngayKetThuc: addDaysISO(-9), chiPhi: 17500000, thanhPham: 'Bộ Đầu Thu MyTV SmartBox 2', soLuongThanhPham: 2500, khau: 2, trangThai: 'Hoàn thành' },

    { maCongDoan: 'CD011', maLenh: 'LSX-HL-004', maNhanVien: 'NV003', tenLenh: 'Kiểm tra linh kiện & PCB đầu vào (IQC)', nhanCong: 4, ngayBatDau: addDaysISO(-7), ngayKetThuc: addDaysISO(-6), chiPhi: 6500000, thanhPham: 'Bộ Linh Kiện Wi-Fi 6 AX3000', soLuongThanhPham: 2000, khau: 1, trangThai: 'Hoàn thành' },
    { maCongDoan: 'CD012', maLenh: 'LSX-HL-004', maNhanVien: 'NV003', tenLenh: 'Gắn linh kiện bề mặt tự động (SMT)', nhanCong: 6, ngayBatDau: addDaysISO(-6), ngayKetThuc: addDaysISO(-4), chiPhi: 18500000, thanhPham: 'Bo Mạch PCBA EW30SX', soLuongThanhPham: 2000, khau: 2, trangThai: 'Hoàn thành' },
    { maCongDoan: 'CD013', maLenh: 'LSX-HL-004', maNhanVien: 'NV009', tenLenh: 'Hàn đối lưu Reflow & Kiểm tra quang học AOI', nhanCong: 5, ngayBatDau: addDaysISO(-3), ngayKetThuc: todayISO(), chiPhi: 15000000, thanhPham: 'Bo Mạch PCBA EW30SX Đạt AOI', soLuongThanhPham: 1450, khau: 3, trangThai: 'Đang thực hiện' },
    { maCongDoan: 'CD014', maLenh: 'LSX-HL-004', maNhanVien: 'NV007', tenLenh: 'Nạp Firmware VNPT OS & Hiệu chuẩn sóng RF', nhanCong: 6, ngayBatDau: addDaysISO(1), ngayKetThuc: addDaysISO(3), chiPhi: 16000000, thanhPham: 'Module Wi-Fi 6 AX3000 Đã Hiệu Chuẩn', soLuongThanhPham: 2000, khau: 4, trangThai: 'Chờ thực hiện' },

    { maCongDoan: 'CD015', maLenh: 'LSX-HL-005', maNhanVien: 'NV009', tenLenh: 'Gắn chip Modem 5G NR MediaTek T750 (SMT)', nhanCong: 6, ngayBatDau: addDaysISO(-4), ngayKetThuc: todayISO(), chiPhi: 28000000, thanhPham: 'Bo Mạch PCBA 5G CPE Outdoor', soLuongThanhPham: 600, khau: 1, trangThai: 'Đang thực hiện' },
    { maCongDoan: 'CD016', maLenh: 'LSX-HL-005', maNhanVien: 'NV010', tenLenh: 'Lắp vỏ chống nước IP67 & Đo kiểm buồng sóng 5G', nhanCong: 6, ngayBatDau: addDaysISO(1), ngayKetThuc: addDaysISO(4), chiPhi: 24000000, thanhPham: 'Thiết Bị 5G CPE Outdoor Hoàn Chỉnh', soLuongThanhPham: 800, khau: 2, trangThai: 'Chờ thực hiện' },
  ]);

  await BanThanhPham.insertMany([
    { maBTP: 'BTP-PCBA-GW040', tenBTP: 'Bo Mạch PCBA ONT GPON GW040-H Đã Hiệu Chuẩn Quang', maCongDoan: 'CD004', soLuong: 5000, donVi: 'Bo mạch', trangThai: 'Đạt chuẩn', ghiChu: 'Độ nhạy thu quang -28dBm đạt chuẩn ITU-T' },
    { maBTP: 'BTP-PCBA-EW12', tenBTP: 'Bo Mạch PCBA Mesh Wi-Fi 6 EW12ST Đạt AOI', maCongDoan: 'CD007', soLuong: 3500, donVi: 'Bo mạch', trangThai: 'Đạt chuẩn', ghiChu: 'Đã test thông mạch ICT 100%' },
    { maBTP: 'BTP-PCBA-SB2', tenBTP: 'Bo Mạch PCBA Đầu Thu MyTV SmartBox 2 4K', maCongDoan: 'CD009', soLuong: 2500, donVi: 'Bo mạch', trangThai: 'Đạt chuẩn', ghiChu: 'Đã nạp Bootloader bảo mật DRM' },
    { maBTP: 'BTP-PCBA-EW30', tenBTP: 'Bo Mạch PCBA Wi-Fi 6 AX3000 EW30SX Đạt AOI', maCongDoan: 'CD013', soLuong: 1450, donVi: 'Bo mạch', trangThai: 'Đang sản xuất', ghiChu: 'Chờ chuyển sang trạm nạp Firmware & RF' },
    { maBTP: 'BTP-MOD-5GCPE', tenBTP: 'Cụm Bo Mạch Thu Phát 5G NR Sub-6GHz T750', maCongDoan: 'CD015', soLuong: 600, donVi: 'Cụm mạch', trangThai: 'Đang sản xuất', ghiChu: 'Đang chạy dây chuyền SMT Line 3' },
  ]);

  await PhieuYeuCauNVL.insertMany([
    {
      maPhieuYCNVL: 'YCNVL-001', maCongDoan: 'CD001', maLenh: 'LSX-HL-001', maNhanVien: 'NV003',
      ngayYeuCau: addDaysISO(-24), trangThai: 'Hoàn thành', ghiChu: 'Cấp phát BOSA GPON & PCB 6 lớp cho LSX-HL-001',
      chiTiets: [
        { maNVL: 'NVL002', tenNVL: 'Module Thu Phát Quang GPON BOSA Class B+ 2.5G', soLuong: 5000 },
        { maNVL: 'NVL003', tenNVL: 'Bo Mạch In PCB 6 Lớp Mạ Vàng ENIG iGate Series', soLuong: 5000 },
      ],
    },
    {
      maPhieuYCNVL: 'YCNVL-002', maCongDoan: 'CD007', maLenh: 'LSX-HL-002', maNhanVien: 'NV003',
      ngayYeuCau: addDaysISO(-18), trangThai: 'Hoàn thành', ghiChu: 'Cấp phát Chipset Wi-Fi 6 & Cụm Ăng-ten cho LSX-HL-002',
      chiTiets: [
        { maNVL: 'NVL001', tenNVL: 'Chipset SoC Wi-Fi 6 Dual-Band Qualcomm IPQ5018', soLuong: 3500 },
        { maNVL: 'NVL005', tenNVL: 'Cụm Ăng-ten Ngầm MU-MIMO 5dBi Băng Tần Kép', soLuong: 3500 },
      ],
    },
    {
      maPhieuYCNVL: 'YCNVL-003', maCongDoan: 'CD011', maLenh: 'LSX-HL-004', maNhanVien: 'NV003',
      ngayYeuCau: addDaysISO(-7), trangThai: 'Hoàn thành', ghiChu: 'Cấp phát Chipset & Vỏ ABS cho LSX-HL-004',
      chiTiets: [
        { maNVL: 'NVL001', tenNVL: 'Chipset SoC Wi-Fi 6 Dual-Band Qualcomm IPQ5018', soLuong: 2000 },
        { maNVL: 'NVL007', tenNVL: 'Bộ Vỏ Nhựa ABS Trắng Sapphire Chống Cháy UL94-V0', soLuong: 2000 },
      ],
    },
    {
      maPhieuYCNVL: 'YCNVL-004', maCongDoan: 'CD015', maLenh: 'LSX-HL-005', maNhanVien: 'NV009',
      ngayYeuCau: addDaysISO(-2), trangThai: 'Chưa xử lý', ghiChu: 'Đề nghị xuất 800 Chipset 5G MediaTek T750 cho dây chuyền SMT Line 3',
      chiTiets: [
        { maNVL: 'NVL009', tenNVL: 'Modem Chipset 5G NR Sub-6GHz MediaTek T750', soLuong: 800 },
      ],
    },
  ]);

  await PhieuYeuCauBTP.insertMany([
    { maPhieuYCBTP: 'YCBTP-001', maCongDoan: 'CD005', maLenh: 'LSX-HL-001', maNhanVien: 'NV007', ngayYeuCau: addDaysISO(-20), trangThai: 'Đã bàn giao', ghiChu: 'Chuyển 5.000 bo mạch PCBA ONT sang dây chuyền Burn-in', chiTiets: [{ maBTP: 'BTP-PCBA-GW040', tenBTP: 'Bo Mạch PCBA ONT GPON GW040-H', soLuong: 5000 }] },
    { maPhieuYCBTP: 'YCBTP-002', maCongDoan: 'CD008', maLenh: 'LSX-HL-002', maNhanVien: 'NV007', ngayYeuCau: addDaysISO(-16), trangThai: 'Đã bàn giao', ghiChu: 'Chuyển 3.500 bo mạch PCBA Mesh Wi-Fi 6 sang buồng sóng RF', chiTiets: [{ maBTP: 'BTP-PCBA-EW12', tenBTP: 'Bo Mạch PCBA Mesh Wi-Fi 6 EW12ST', soLuong: 3500 }] },
    { maPhieuYCBTP: 'YCBTP-003', maCongDoan: 'CD014', maLenh: 'LSX-HL-004', maNhanVien: 'NV009', ngayYeuCau: todayISO(), trangThai: 'Chờ bàn giao', ghiChu: 'Bàn giao đợt 1 gồm 1.450 bo mạch EW30SX đạt AOI', chiTiets: [{ maBTP: 'BTP-PCBA-EW30', tenBTP: 'Bo Mạch PCBA Wi-Fi 6 AX3000 EW30SX', soLuong: 1450 }] },
  ]);

  await TienDoSanXuat.insertMany([
    { maTienDoSX: 'TDSX-001', maCongDoan: 'CD006', maLenh: 'LSX-HL-001', maNhanVien: 'NV003', ngaySX: addDaysISO(-19), chiTiets: [{ maBTP: 'BTP-PCBA-GW040', soLuong: 4985, trangThai: 'Hoàn tất 100% Burn-in & Đóng gói' }] },
    { maTienDoSX: 'TDSX-002', maCongDoan: 'CD008', maLenh: 'LSX-HL-002', maNhanVien: 'NV007', ngaySX: addDaysISO(-14), chiTiets: [{ maBTP: 'BTP-PCBA-EW12', soLuong: 3490, trangThai: 'Đạt chuẩn thu phát Wi-Fi 6' }] },
    { maTienDoSX: 'TDSX-003', maCongDoan: 'CD010', maLenh: 'LSX-HL-003', maNhanVien: 'NV010', ngaySX: addDaysISO(-9), chiTiets: [{ maBTP: 'BTP-PCBA-SB2', soLuong: 2500, trangThai: 'Đạt chuẩn giải mã 4K HDR' }] },
    { maTienDoSX: 'TDSX-004', maCongDoan: 'CD013', maLenh: 'LSX-HL-004', maNhanVien: 'NV009', ngaySX: todayISO(), chiTiets: [{ maBTP: 'BTP-PCBA-EW30', soLuong: 1450, trangThai: 'Đạt kiểm tra quang học AOI (72.5%)' }] },
  ]);

  await PhieuNghiemThu.insertMany([
    { maPhieuNghiemThu: 'PNT-QC-001', maCongDoan: 'CD006', maLenh: 'LSX-HL-001', maNhanVien: 'NV007', tongSoLuongSanPham: 5000, tongSoLuongDat: 4985, tongSoLuongKhongDat: 15, ngayNghiemThu: addDaysISO(-19), ghiChu: 'Đạt chuẩn QCVN 117/BTTTT; 15 thiết bị suy hao quang chuyển Rework' },
    { maPhieuNghiemThu: 'PNT-QC-002', maCongDoan: 'CD008', maLenh: 'LSX-HL-002', maNhanVien: 'NV007', tongSoLuongSanPham: 3500, tongSoLuongDat: 3490, tongSoLuongKhongDat: 10, ngayNghiemThu: addDaysISO(-14), ghiChu: 'Đạt chuẩn Wi-Fi Alliance AX1800; 10 bộ cân chỉnh lại ăng-ten' },
    { maPhieuNghiemThu: 'PNT-QC-003', maCongDoan: 'CD010', maLenh: 'LSX-HL-003', maNhanVien: 'NV010', tongSoLuongSanPham: 2500, tongSoLuongDat: 2500, tongSoLuongKhongDat: 0, ngayNghiemThu: addDaysISO(-9), ghiChu: '100% đầu thu MyTV SmartBox 2 đạt test 4K liên tục 24h' },
  ]);

  await PhieuSanXuatBu.insertMany([
    { maPhieuBu: 'PSXB-001', maLenh: 'LSX-HL-001', maSanPham: 'SP001', maPhieuNghiemThu: 'PNT-QC-001', soLuongKhongDat: 15, ghiChu: 'Thay lại cụm BOSA quang và cân chỉnh công suất phát Laser cho 15 modem GW040-H' },
    { maPhieuBu: 'PSXB-002', maLenh: 'LSX-HL-002', maSanPham: 'SP002', maPhieuNghiemThu: 'PNT-QC-002', soLuongKhongDat: 10, ghiChu: 'Hàn lại jack U.FL ăng-ten MIMO 5GHz và test lại buồng RF' },
  ]);

  await PhieuYeuCauXuatSP.insertMany([
    { maPhieuYCXSP: 'YCXSP-001', maPhieuNghiemThu: 'PNT-QC-001', maNhanVien: 'NV003', ngayYeuCau: addDaysISO(-19), trangThai: 'Hoàn thành', ghiChu: 'Bàn giao 4.985 Modem ONT iGate GW040-H về Kho Tổng Hòa Lạc', chiTiets: [{ maSanPham: 'SP001', soLuong: 4985, ngaySanXuat: addDaysISO(-20), hanSuDung: addDaysISO(1070), ghiChu: 'Đã đồng bộ dải MAC' }] },
    { maPhieuYCXSP: 'YCXSP-002', maPhieuNghiemThu: 'PNT-QC-002', maNhanVien: 'NV003', ngayYeuCau: addDaysISO(-14), trangThai: 'Hoàn thành', ghiChu: 'Bàn giao 3.490 Thiết bị Mesh Wi-Fi 6 EW12ST về Kho Tổng Hòa Lạc', chiTiets: [{ maSanPham: 'SP002', soLuong: 3490, ngaySanXuat: addDaysISO(-14), hanSuDung: addDaysISO(1080), ghiChu: 'Đã dán tem bảo hành QR' }] },
    { maPhieuYCXSP: 'YCXSP-003', maPhieuNghiemThu: 'PNT-QC-003', maNhanVien: 'NV010', ngayYeuCau: addDaysISO(-8), trangThai: 'Chưa xác nhận', ghiChu: 'Đề nghị Kho Tổng Hòa Lạc tiếp nhận 2.500 Đầu thu MyTV SmartBox 2 vừa nghiệm thu', chiTiets: [{ maSanPham: 'SP004', soLuong: 2500, ngaySanXuat: addDaysISO(-9), hanSuDung: addDaysISO(1085), ghiChu: 'Chờ Thủ kho tiếp nhận' }] },
  ]);

  log(`[Seed] Seeded all 27 MongoDB collections into '${process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/vnpt_erp'}' successfully!`);
}

// Allow running directly via `npm run seed`
const isDirectRun = process.argv[1]?.endsWith('seed.js');
if (isDirectRun) {
  connectDB()
    .then(() => runSeed())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[Seed] Failed:', err);
      process.exit(1);
    });
}
