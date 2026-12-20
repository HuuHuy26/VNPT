# VNPT Enterprise ERP — Hệ Thống Quản Trị Tổ Hợp Công Nghệ & Sản Xuất Thiết Bị Viễn Thông

> **Phiên bản:** `3.0.0` (MongoDB Edition)  
> **Kiến trúc:** Modular Fullstack Web ERP — **React 19 + Vite 8 + Tailwind CSS v4** | **Node.js + Express 5 + Mongoose** | **MongoDB (`vnpt_erp`)**  
> **Phạm vi nghiệp vụ:** Tinh gọn, chuyên sâu **3 phân hệ cốt lõi**: **Quản lý Kho thông minh (WMS)**, **Quản lý Sản xuất thiết bị viễn thông (MES)**, **Quản lý Nhân sự & Tiền lương (HRM)**.

---

## 1. Tổng Quan Kiến Trúc Hệ Thống

```mermaid
flowchart LR
    subgraph Client["Frontend (Port 5173 / 3000)"]
        UI["React 19 + Vite 8 + Tailwind CSS v4\nAxios · Recharts · Lucide Icons"]
    end

    subgraph Server["Backend API (Port 8000)"]
        API["Node.js + Express 5\nREST API · bcryptjs · CORS"]
        WMS["/api/warehouse/*\nWMS Router"]
        MES["/api/production/*\nMES Router"]
        HRM["/api/hr/*\nHRM Router"]
        API --> WMS
        API --> MES
        API --> HRM
    end

    subgraph Database["MongoDB Server (Port 27017)"]
        DB[("Database: vnpt_erp\n27 Collections (Mongoose 8)\nAtomic Stock · Embedded Details")]
    end

    UI -->|HTTP / JSON| API
    WMS --> DB
    MES --> DB
    HRM --> DB
```

### Điểm nổi bật kỹ thuật (Chuẩn Production ERP)
- **Giao dịch tồn kho nguyên tử (Atomic Inventory Updates):** Xuất kho NVL/thành phẩm sử dụng `$inc` kèm điều kiện `soLuongTonHienTai >= qty` và tự động hoàn tác (rollback) nếu phát hiện xung đột dữ liệu (race condition).
- **Đồng bộ liên phân hệ thời gian thực:**
  - Duyệt Lệnh sản xuất (`LSX`) → Tự động sinh **6 công đoạn SMT** chuẩn nhà máy Hòa Lạc và tạo phiếu yêu cầu cấp phát NVL (`PhieuYeuCauNVL`).
  - Hoàn thành công đoạn → Tự động upsert **Bán thành phẩm (`BanThanhPham`)** với đơn vị `Bo mạch`, tự động kích hoạt công đoạn kế tiếp.
  - Nghiệm thu QC (`PhieuNghiemThu`) → Kiểm tra chặt `Đạt + Không đạt === Tổng`; tự động phát sinh **Phiếu sản xuất bù (`PhieuSanXuatBu`)** nếu có lỗi và **Phiếu bàn giao kho (`PhieuYeuCauXuatSP`)** cho sản phẩm đạt chuẩn.
  - Hoàn thành nhập kho thành phẩm → Tự động tạo/cộng lô `TonKho` và đóng phiếu bàn giao liên kết.
- **Bảo vệ toàn vẹn nghiệp vụ Nhân sự (HR-BR01 → HR-BR11):**
  - Mã hóa mật khẩu bằng **`bcryptjs` (salt rounds: 10)**; chặn mật khẩu mặc định `123456` khi đổi mật khẩu (`HR-BR11`).
  - Chặn xóa nhân viên đã phát sinh hợp đồng, bảng công/lương hoặc chứng từ kho/sản xuất (`HR-BR06`).
  - Chặn xóa phòng ban/chức vụ đang có nhân sự trực thuộc (`HR-FR07`).
  - Một nhân viên chỉ có **1 hợp đồng hiệu lực** tại một thời điểm (`HR-BR01`), lương cơ bản `> 0` (`HR-BR08`).
  - Chấm công & tính lương sắp xếp **đúng thứ tự thời gian** qua hàm `monthSortKey("MM/YYYY")` (khắc phục lỗi sắp xếp chuỗi qua năm).
- **Chiến lược xuất kho ưu tiên hạn kiểm định (`FEFO`):** Cảnh báo tự động lô sắp hết hạn và lô tồn kho dưới định mức an toàn.

---

## 2. Công Nghệ, Ngôn Ngữ, Thư Viện & Công Cụ

### 2.1. Ngôn ngữ & Môi trường thực thi
| Thành phần | Công nghệ / Ngôn ngữ | Phiên bản |
| :--- | :--- | :--- |
| **Ngôn ngữ chính** | JavaScript (ES Modules — `"type": "module"`), JSX, CSS, HTML5 | ES2022+ |
| **Runtime Backend** | Node.js | `v26.13.1` (Docker: `node:22-alpine`) |
| **Package Manager** | npm | Bundled with Node.js |
| **Cơ sở dữ liệu** | **MongoDB Community Server** | `9.0` (Docker: `mongo:8.0`) |
| **GUI Quản trị DB** | **MongoDB Compass** | `1.53.3` |
| **Containerization** | Docker & Docker Compose (Multi-service) | Compose Spec v3+ |
| **Reverse Proxy (Prod FE)** | Nginx | Alpine |
| **Quản lý mã nguồn** | Git & GitHub | Remote: `HuuHuy26/VNPT.git` |

### 2.2. Frontend (`HT QL Kho/FE/package.json`)
| Thư viện / Công cụ | Phiên bản | Vai trò |
| :--- | :--- | :--- |
| `react` / `react-dom` | `^19.2.8` | Thư viện UI cốt lõi |
| `vite` | `^8.2.2` | Build tool & Dev server siêu nhanh (HMR) |
| `@vitejs/plugin-react` | `^6.1.0` | Hỗ trợ React Fast Refresh & JSX |
| `tailwindcss` / `@tailwindcss/vite` | `^4.3.3` | Utility-first CSS framework (VNPT Sapphire Theme) |
| `react-router-dom` | `^7.18.3` | Điều hướng SPA & Protected Routes cho 3 phân hệ |
| `axios` | `^1.20.0` | HTTP client gọi REST API (kèm interceptor phân quyền HRM) |
| `recharts` | `^3.10.1` | Biểu đồ trực quan (KPI Kho, Sản xuất, Nhân sự & Lương) |
| `lucide-react` | `^1.43.0` | Bộ icon vector hiện đại |
| `clsx` | `^2.1.1` | Ghép class Tailwind linh hoạt |
| `oxlint` | `^1.79.0` | Linter tốc độ cao |

### 2.3. Backend (`HT QL Kho/BE/package.json`)
| Thư viện / Công cụ | Phiên bản | Vai trò |
| :--- | :--- | :--- |
| `express` | `^5.1.0` | Framework REST API (Router tách riêng 3 phân hệ) |
| `mongoose` | `^8.13.2` | ODM kết nối & mô hình hóa 27 MongoDB Collections |
| `bcryptjs` | `^3.0.2` | Mã hóa & xác thực mật khẩu công vụ an toàn |
| `cors` | `^2.8.5` | Cho phép kết nối chéo nguồn (FE ↔ BE) |
| `dotenv` | `^16.4.7` | Quản lý biến môi trường (`PORT`, `MONGO_URI`) |

---

## 3. Cấu Trúc Thư Mục Dự Án

```text
ERP_VNPT/
├── HT QL Kho/
│   ├── BE/                               # Node.js + Express 5 + Mongoose API
│   │   ├── src/
│   │   │   ├── config/db.js              # Kết nối MongoDB (`vnpt_erp`)
│   │   │   ├── models/index.js           # Định nghĩa 27 Mongoose Schemas & Indexes
│   │   │   ├── routes/
│   │   │   │   ├── warehouse.js          # API Phân hệ Kho (WMS)
│   │   │   │   ├── production.js         # API Phân hệ Sản xuất (MES)
│   │   │   │   └── hr.js                 # API Phân hệ Nhân sự & Tiền lương (HRM)
│   │   │   ├── utils/helpers.js          # Helpers: ngày ISO, regex, monthSortKey, error handler
│   │   │   ├── seed.js                   # Seed dữ liệu mẫu chuẩn VNPT cho đủ 27 collections
│   │   │   └── server.js                 # Entry point Express 5 + /api/health
│   │   ├── .env / .env.example / .env.docker
│   │   ├── Dockerfile
│   │   └── package.json
│   └── FE/                               # React 19 + Vite 8 + Tailwind CSS v4
│       ├── public/images/                # Ảnh thương hiệu VNPT Technology (hero, factory, warehouse, devices)
│       ├── src/
│       │   ├── components/               # Sidebar, Header, VNPTLogo, StatusBadge, FefoBadge, Pagination
│       │   ├── context/AuthContext.jsx   # Quản lý phiên đăng nhập & phân quyền
│       │   ├── modules/HR/               # Trang Nhân sự, Phòng ban, Chức vụ, Hợp đồng, Chấm công, Lương, Tài khoản
│       │   ├── pages/
│       │   │   ├── Dashboard.jsx         # Tổng quan Kho thông minh
│       │   │   ├── Inventory/            # Lô tồn kho, FEFO, Cảnh báo, Đề nghị bổ sung
│       │   │   ├── Inbound/              # Nhập kho NVL & Thành phẩm
│       │   │   ├── Outbound/             # Xuất kho NVL & Điều phối thiết bị VNPT tỉnh/TP
│       │   │   ├── MasterData/           # Danh mục NVL, NCC, Kho, Sản phẩm
│       │   │   ├── Production/           # Lệnh SX, 6 Công đoạn SMT, BTP, QC, Bàn giao, Báo cáo
│       │   │   ├── Login.jsx             # Đăng nhập SSO VNPT
│       │   │   └── PortalHome.jsx        # Cổng điều hành 3 phân hệ ERP
│       │   ├── services/api.js & hrApi.js
│       │   └── App.jsx / index.css
│       ├── Dockerfile
│       └── package.json
├── docker-compose.yml                    # Stack Docker: mongo:8.0 + Node BE + Nginx FE
├── run_dev.bat                           # Script chạy nhanh Local (Windows)
├── run_docker.bat                        # Script chạy bằng Docker Compose
├── .gitignore
└── README.md
```

---

## 4. Cơ Sở Dữ Liệu MongoDB (`vnpt_erp` — 27 Collections)

Tất cả chi tiết phiếu (dòng NVL, dòng thiết bị, dòng yêu cầu) được **nhúng trực tiếp (`chiTiets` embedded sub-documents)** chuẩn NoSQL Document Design giúp đọc chứng từ nguyên khối nhanh và giảm join dư thừa.

### 4.1. Phân hệ Nhân sự & Tiền lương (HRM) — 7 Collections
| Collection | Khóa định danh | Mô tả & Trường chính | Indexes nổi bật |
| :--- | :--- | :--- | :--- |
| `phong_ban` | `maPhongBan` | Danh mục phòng ban/ban điều hành (`tenPhongBan`) | `unique(maPhongBan)` |
| `chuc_vu` | `maChucVu` | Chức vụ & phụ cấp mặc định (`tenChucVu`, `phuCap`) | `unique(maChucVu)` |
| `nhan_vien` | `maNV` | Hồ sơ CBNV (`hoTen`, `soDienThoai`, `email`, `trinhDo`, `maPhongBan`, `maChucVu`, `trangThai`) | `unique(maNV, soDienThoai)` |
| `hop_dong` | `maHopDong` | Hợp đồng lao động (`maNV`, `loaiHopDong`, `ngayHieuLuc`, `ngayHetHan`, `mucLuongCoBan`, `trangThai`) | `unique(maHopDong)`, `idx(maNV)` |
| `bang_cong` | `maBangCong` | Chấm công tháng (`maNV`, `thang` `MM/YYYY`, `soNgayCong`, `soGioTangCa`, `soNgayNghiPhep`, `trangThai`, `lyDoGiaiTrinh`) | `unique(maNV, thang)` |
| `bang_luong` | `maBangLuong` | Bảng lương thực nhận (`maNV`, `maBangCong`, `maHopDong`, `luongCoBan`, `phuCap`, `luongTangCa`, `khauTru`, `tongThucNhan`, `trangThai`) | `unique(maNV, thang)` |
| `tai_khoan` | `maTaiKhoan` | Tài khoản đăng nhập (`maNV`, `matKhau` bcrypt, `vaiTro`, `trangThai`, `phaiDoiMatKhau`) | `unique(maTaiKhoan, maNV)` |

### 4.2. Phân hệ Quản lý Kho thông minh (WMS) — 11 Collections
| Collection | Khóa định danh | Mô tả & Trường chính | Indexes nổi bật |
| :--- | :--- | :--- | :--- |
| `kho` | `maKho` | Hệ thống kho (`KHO-HL01`, `KHO-SMT02`, `KHO-MT03`, `KHO-MN04`) | `unique(maKho)` |
| `loai_nvl` | `maLoaiNVL` | Nhóm linh kiện bán dẫn, quang điện tử, PCB, vỏ, nguồn, bao bì ESD | `unique(maLoaiNVL)` |
| `nguyen_vat_lieu` | `maNVL` | Danh mục NVL điện tử (`maLoaiNVL`, `tenNVL`, `donVi`, `hanSuDung`) | `unique(maNVL)`, `idx(maLoaiNVL)` |
| `nha_cung_cap` | `maNCC` | Đối tác cung ứng (Qualcomm, Sumitomo, Meiko, Samsung, Foxconn, Delta…) | `unique(maNCC)` |
| `san_pham` | `maSanPham` | Thiết bị viễn thông VNPT (Modem ONT, Mesh Wi-Fi 6, 5G CPE, SmartBox, SFP+…) | `unique(maSanPham)` |
| `ton_kho` | `maTonKho` | Tồn kho theo lô & hạn dùng FEFO (`maKho`, `maSP`/`maSanPham`, `maNVL`, `soLuongNhap`, `soLuongTonHienTai`, `tongDungTichQuyDoi`, `hanSuDung`, `trangThai`) | `unique(maTonKho)`, `idx(maKho, hanSuDung)` |
| `phieu_nhap_nvl` | `maPhieuNhapNVL` | Phiếu nhập linh kiện từ NCC (**embedded** `chiTiets[]`) | `unique(maPhieuNhapNVL)`, `idx(maNCC)` |
| `phieu_nhap_sp` | `maPhieuNhapSP` | Phiếu nhập thành phẩm từ nhà máy (`maPhieuYCXSP`, **embedded** `chiTiets[]`) | `unique(maPhieuNhapSP)` |
| `phieu_xuat_nvl` | `maPhieuXuatNVL` | Phiếu xuất NVL cho dây chuyền SMT (`maPhieuYeuCauNVL`, **embedded** `chiTiets[]`) | `unique(maPhieuXuatNVL)` |
| `phieu_xuat_sp` | `maPhieuXuatSP` | Phiếu điều phối thiết bị cho VNPT tỉnh/TP (`donViNhan`, **embedded** `chiTiets[]`) | `unique(maPhieuXuatSP)` |
| `de_nghi_bo_sung_sp` | `maDeNghi` | Đề nghị sản xuất bổ sung khi tồn kho thấp (`maSanPham`, `maKho`, `soLuong`, `ngayCanHang`) | `unique(maDeNghi)` |

### 4.3. Phân hệ Quản lý Sản xuất (MES) — 9 Collections
| Collection | Khóa định danh | Mô tả & Trường chính | Indexes nổi bật |
| :--- | :--- | :--- | :--- |
| `lenh_san_xuat` | `maLenh` | Lệnh sản xuất thiết bị (`tenLenh`, `ngayTaoLenh`, `trangThai`, **embedded** `chiTiets[]`) | `unique(maLenh)` |
| `cong_doan` | `maCongDoan` | 6 công đoạn dây chuyền SMT/Reflow/AOI/Firmware/Burn-in/ESD (`maLenh`, `khau`, `chiPhi`, `nhanCong`, `trangThai`) | `unique(maCongDoan)`, `idx(maLenh)` |
| `ban_thanh_pham` | `maBTP` | Bán thành phẩm bo mạch PCBA giữa các công đoạn (`maCongDoan`, `soLuong`, `donVi: "Bo mạch"`) | `unique(maBTP)`, `idx(maCongDoan)` |
| `phieu_yeu_cau_nvl` | `maPhieuYCNVL` | Yêu cầu cấp phát linh kiện cho lệnh SX (**embedded** `chiTiets[]`) | `unique(maPhieuYCNVL)`, `idx(maLenh)` |
| `phieu_yeu_cau_btp` | `maPhieuYCBTP` | Phiếu bàn giao BTP giữa các công đoạn (**embedded** `chiTiets[]`) | `unique(maPhieuYCBTP)` |
| `tien_do_san_xuat` | `maTienDoSX` | Nhật ký tiến độ sản xuất theo ngày (**embedded** `chiTiets[]`) | `unique(maTienDoSX)` |
| `phieu_nghiem_thu` | `maPhieuNghiemThu` | Biên bản kiểm định QA/QC (`tongSoLuongSanPham`, `tongSoLuongDat`, `tongSoLuongKhongDat`) | `unique(maPhieuNghiemThu)`, `idx(maLenh)` |
| `phieu_san_xuat_bu` | `maPhieuBu` | Phiếu sản xuất bù / rework khi QC phát hiện lỗi (`maPhieuNghiemThu`, `soLuongKhongDat`) | `unique(maPhieuBu)`, `idx(maLenh)` |
| `phieu_yeu_cau_xuat_sp` | `maPhieuYCXSP` | Phiếu bàn giao thành phẩm đạt QC sang Kho tổng (**embedded** `chiTiets[]`) | `unique(maPhieuYCXSP)`, `idx(maPhieuNghiemThu)` |

---

## 5. Tổng Quan REST API Endpoints

| Nhóm | Prefix | Các endpoint tiêu biểu |
| :--- | :--- | :--- |
| **Health Check** | `/api/health` | `GET /api/health` (Ping MongoDB + đếm documents đủ 27 collections) |
| **Kho (WMS)** | `/api/warehouse` | `master-data/{materials,material-types,products,suppliers,warehouses,staff}`, `inventory`, `inventory/fefo-suggestions`, `inventory/alerts/{near-expiry,low-stock}`, `inventory/locations/{products,materials}`, `inventory/replenishments`, `inbound/{raw-materials,products}` (`approve`/`reject`/`complete`), `outbound/{raw-materials,products}` (`approve`/`reject`/`complete`), `reports/{summary,audit-trail/:maTonKho}` |
| **Sản xuất (MES)** | `/api/production` | `products`, `dashboard`, `reports/{volume,efficiency,quality}`, `orders` (`approve`/`reject`/`complete`), `stages` (`start`/`complete`/`incident`/`resume`/`assign`), `material-requests` (`/availability`, `/:id/status`), `semi-finished`, `btp-transfers`, `progress-logs`, `qc-reports`, `compensations`, `handovers`, `handover-warehouse`, `warehouse-replenishments` |
| **Nhân sự (HRM)** | `/api/hr` | `dashboard`, `reports/{staff,payroll}`, `employees`, `departments`, `positions`, `contracts`, `timesheets` (`/lock`), `payroll` (`/calculate`, `/lock`, `/unlock`, `/export`), `accounts` (`/toggle-lock`, `/assign-role`), `auth/{login,change-password}` |

---

## 6. Tài Khoản Đăng Nhập Mẫu (Mật khẩu mặc định: `123456`)

| Mã NV | Họ Tên | Số Điện Thoại | Chức Vụ | Vai Trò HRM |
| :--- | :--- | :--- | :--- | :--- |
| `NV005` | Trịnh Đình Đức | `0915678901` | Tổng Giám Đốc Điều Hành (CEO) | `QuanLyNhanSu` |
| `NV001` | Nguyễn Văn Hùng | `0911234567` | Trưởng Trung Tâm Kho Vận & Chuỗi Cung Ứng | `QuanLyNhanSu` |
| `NV002` | Trần Thị Thu Thảo | `0912345678` | Trưởng Ban Tổ Chức Nhân Sự | `QuanLyNhanSu` |
| `NV004` | Phạm Hoàng Nam | `0914567890` | Giám Đốc Nhà Máy CNC Hòa Lạc | `QuanLyNhanSu` |
| `NV008` | Hoàng Kim Ngân | `0918901234` | Chuyên Viên Nhân Sự & Tiền Lương (C&B) | `ChuyenVienNhanSu` |
| `NV003` | Lê Minh Tuấn | `0913456789` | Trưởng Ca Dây Chuyền SMT | `NhanVien` |
| `NV006` | Đặng Mai Phương | `0917654321` | Kỹ Sư Kiểm Soát Kho Thông Minh | `NhanVien` |
| `NV007` | Vũ Quốc Bảo | `0916789012` | Kỹ Sư Kiểm Định Quang - Sóng RF (QA/QC) | `NhanVien` |

---

## 7. Hướng Dẫn Cài Đặt & Khởi Chạy

### Cách 1: Chạy trực tiếp trên Windows (Khuyên dùng khi Dev)
**Yêu cầu:** Node.js `>= 18` và MongoDB Server đang chạy trên `127.0.0.1:27017`.

```bash
# 1. Cài đặt & Seed dữ liệu MongoDB (chỉ cần chạy lần đầu)
cd "HT QL Kho/BE"
npm install
npm run seed

# 2. Cài đặt Frontend
cd "../FE"
npm install
```

Sau đó double-click file **`run_dev.bat`** ở thư mục gốc (hoặc chạy 2 terminal riêng):
- **Backend:** `cd "HT QL Kho/BE" && npm run dev` → `http://localhost:8000`
- **Frontend:** `cd "HT QL Kho/FE" && npm run dev` → `http://localhost:5173`
- **Kiểm tra dữ liệu trên MongoDB Compass:** Kết nối `mongodb://127.0.0.1:27017`, mở database **`vnpt_erp`** để xem đủ **27 collections** cập nhật theo thời gian thực khi thao tác trên web.

### Cách 2: Chạy bằng Docker Compose
```bash
docker compose up -d --build
docker compose exec be npm run seed
```
- **Frontend (Nginx):** `http://localhost:3000`
- **Backend API:** `http://localhost:8000`
- **MongoDB:** `localhost:27017`

---

## 8. Kết Quả Kiểm Thử Tích Hợp (Live MongoDB Verification)

Hệ thống đã được kiểm thử tự động toàn diện trên **MongoDB Server 9.0 live (`127.0.0.1:27017/vnpt_erp`)**:
- **Frontend Build (`vite build`):** `PASS` (`2,529 modules transformed`, `0 errors`).
- **E2E API + MongoDB Persistence Suite:** **`79 / 79 PASSED, 0 FAILED`**:
  - Kiểm tra `GET /api/health` xác nhận đủ **27 collections** và dữ liệu seed sống (`193` documents).
  - Kiểm tra toàn bộ GET endpoints của **WMS, MES, HRM**.
  - Kiểm tra **Create → Verify trực tiếp trong MongoDB → Update → Delete** cho NVL, Phiếu nhập NVL (`TonKho` tăng nguyên tử `6500 → 6550`), Phiếu xuất thành phẩm (`TonKho` giảm nguyên tử `3785 → 3775`).
  - Kiểm tra **Lệnh SX → Duyệt → Tự sinh 6 công đoạn SMT & `PhieuYeuCauNVL` trong MongoDB**.
  - Kiểm tra **QC validation (`422`)** và tự sinh **`PhieuSanXuatBu` + `PhieuYeuCauXuatSP` trong MongoDB**.
  - Kiểm tra **Đăng nhập bcrypt (`200`/`401`)**, chặn xóa nhân sự có lịch sử (**`HR-BR06`, `409`**), tạo nhân viên tự sinh tài khoản `tai_khoan`, chặn lương cơ bản `<= 0` (**`HR-BR08`, `422`**).
