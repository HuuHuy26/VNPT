# VNPT Enterprise ERP — Hệ Thống Quản Trị Tổ Hợp Công Nghệ & Sản Xuất Thiết Bị Viễn Thông

> **Phiên bản:** `3.1.0` (MongoDB Atlas + Vercel Serverless Edition)  
> **Live Production:** [https://vnpt-erp.vercel.app](https://vnpt-erp.vercel.app)  
> **Live API Health:** [https://vnpt-erp.vercel.app/api/health](https://vnpt-erp.vercel.app/api/health)  
> **Kiến trúc:** 100% JavaScript (ES Modules) · **React 19 + Vite 8 + Tailwind CSS v4** | **Node.js + Express 5 + Mongoose 8 (Vercel Serverless)** | **MongoDB Atlas (`vnpt_erp`)**  
> **Phạm vi nghiệp vụ:** **3 phân hệ cốt lõi**: **Quản lý Kho thông minh (WMS)**, **Quản lý Sản xuất thiết bị viễn thông (MES)**, **Quản lý Nhân sự & Tiền lương (HRM)**.

---

## 1. Tổng Quan Kiến Trúc Hệ Thống

```mermaid
flowchart LR
    subgraph Client["Frontend SPA (Vercel CDN / Port 5173)"]
        UI["React 19 + Vite 8 + Tailwind CSS v4\nAxios · Recharts · Lucide Icons"]
    end

    subgraph Server["Backend API (Vercel Serverless /api/* · Local Port 8000)"]
        ENTRY["api/index.js → BE/src/app.js\nExpress 5 · bcryptjs · CORS · Cached DB + Auto-Seed"]
        WMS["/api/warehouse/*\nWMS Router"]
        MES["/api/production/*\nMES Router"]
        HRM["/api/hr/*\nHRM Router"]
        ENTRY --> WMS
        ENTRY --> MES
        ENTRY --> HRM
    end

    subgraph Database["MongoDB Atlas Cloud / Local (Port 27017)"]
        DB[("Database: vnpt_erp\n27 Collections · 193 Seed Docs\nAtomic Stock · Embedded Details")]
    end

    UI -->|HTTPS / JSON| ENTRY
    WMS --> DB
    MES --> DB
    HRM --> DB
```

### Điểm nổi bật kỹ thuật (Chuẩn Production ERP)
- **Không cần bật `localhost:8000` khi dùng online:** Toàn bộ Backend Express 5 chạy trực tiếp dưới dạng **Vercel Serverless Function** tại `/api/*` (`api/index.js` → `HT QL Kho/BE/src/app.js`), tái sử dụng kết nối Mongoose qua `globalThis.__vnptMongoCache` và tự động seed đủ **27 collections** nếu database cloud mới đang trống.
- **100% JavaScript & Tailwind CSS v4 thuần:** Không còn PHP/Laravel/MySQL/SQL; toàn bộ giao diện được viết bằng **Tailwind CSS v4** (`@import "tailwindcss"`, `@theme`, `@layer base`, `@utility`).
- **Giao dịch tồn kho nguyên tử (Atomic Inventory Updates):** Xuất kho NVL/thành phẩm dùng `$inc` kèm điều kiện `soLuongTonHienTai >= qty` và tự động rollback nếu có xung đột dữ liệu.
- **Đồng bộ liên phân hệ thời gian thực:**
  - Duyệt Lệnh sản xuất (`LSX`) → Tự động sinh **6 công đoạn SMT** chuẩn nhà máy Hòa Lạc và tạo phiếu yêu cầu cấp phát NVL (`PhieuYeuCauNVL`).
  - **Theo dõi tiến độ công đoạn theo giờ:** Các thẻ **`ĐANG THỰC HIỆN`** trên trang Công đoạn có thể nhấn vào để xem **KPI Kế hoạch vs Thực tế**, **`%` khối lượng công việc**, **thời gian ước tính hoàn thành (ETA)**, biểu đồ **`ComposedChart` 8 khung giờ (08:00–15:00)** và bảng chênh lệch từng giờ.
  - Hoàn thành công đoạn → Tự động upsert **Bán thành phẩm (`BanThanhPham`)** với đơn vị `Bo mạch`, tự động kích hoạt công đoạn kế tiếp.
  - Nghiệm thu QC (`PhieuNghiemThu`) → Kiểm tra chặt `Đạt + Không đạt === Tổng`; tự động phát sinh **Phiếu sản xuất bù (`PhieuSanXuatBu`)** nếu có lỗi và **Phiếu bàn giao kho (`PhieuYeuCauXuatSP`)** cho sản phẩm đạt chuẩn.
  - Hoàn thành nhập kho thành phẩm → Tự động tạo/cộng lô `TonKho` và đóng phiếu bàn giao liên kết.
- **Bảo vệ toàn vẹn nghiệp vụ Nhân sự (HR-BR01 → HR-BR11):**
  - Mã hóa mật khẩu bằng **`bcryptjs` (salt rounds: 10)**; chặn mật khẩu mặc định `123456` khi đổi mật khẩu (`HR-BR11`).
  - Chặn xóa nhân viên đã phát sinh hợp đồng, bảng công/lương hoặc chứng từ kho/sản xuất (`HR-BR06`).
  - Chặn xóa phòng ban/chức vụ đang có nhân sự trực thuộc (`HR-FR07`).
  - Một nhân viên chỉ có **1 hợp đồng hiệu lực** tại một thời điểm (`HR-BR01`), lương cơ bản `> 0` (`HR-BR08`).
  - Chấm công & tính lương sắp xếp **đúng thứ tự thời gian** qua hàm `monthSortKey("MM/YYYY")`.
- **UI/UX Sidebar Accordion đồng bộ 3 phân hệ:** Dùng chung component `CollapsibleNavGroup.jsx` — khoảng cách thoáng (`w-72`, `py-2.5`), gộp nhóm có thể đóng/mở kèm badge số lượng mục con và tự mở nhóm đang active.
- **Chiến lược xuất kho ưu tiên hạn kiểm định (`FEFO`):** Cảnh báo tự động lô sắp hết hạn và lô tồn kho dưới định mức an toàn.

---

## 2. Công Nghệ, Ngôn Ngữ, Thư Viện & Công Cụ

### 2.1. Ngôn ngữ, Nền tảng & Hạ tầng
| Thành phần | Công nghệ / Ngôn ngữ | Phiên bản / Ghi chú |
| :--- | :--- | :--- |
| **Ngôn ngữ mã nguồn** | JavaScript (ES Modules — `"type": "module"`), JSX, HTML5 | **100% JS** (`45` `.jsx`, `15+` `.js`, `0` `.php`/`.sql`/`.ts`) |
| **Styling** | **Tailwind CSS v4** | `^4.3.3` (`@theme`, `@layer base`, `@utility`) |
| **Runtime Backend** | Node.js | Local `v26.13.1` · Docker `node:22-alpine` · Vercel Serverless |
| **Cơ sở dữ liệu** | **MongoDB Atlas (Cloud)** & **MongoDB Server** (Local) | Cloud M0 (`vnpt_erp`) · Local `9.0` · Docker `mongo:8.0` |
| **GUI Quản trị DB** | **MongoDB Compass** | `1.53.3` |
| **Hosting & CI/CD** | **Vercel** (Auto-deploy từ GitHub nhánh `main`) | Frontend Static CDN + Serverless Functions (`/api/*`) |
| **Containerization** | Docker & Docker Compose | Multi-service (`mongo` + `be` + `fe`) |
| **Reverse Proxy (Docker FE)** | Nginx | Alpine |
| **Quản lý mã nguồn** | Git & GitHub | [https://github.com/HuuHuy26/VNPT](https://github.com/HuuHuy26/VNPT) |

### 2.2. Frontend (`HT QL Kho/FE/package.json`)
| Thư viện / Công cụ | Phiên bản | Vai trò |
| :--- | :--- | :--- |
| `react` / `react-dom` | `^19.2.8` | Thư viện UI cốt lõi |
| `vite` | `^8.2.2` | Build tool & Dev server siêu nhanh (HMR) |
| `@vitejs/plugin-react` | `^6.1.0` | Hỗ trợ React Fast Refresh & JSX |
| `tailwindcss` / `@tailwindcss/vite` | `^4.3.3` | Utility-first CSS framework (VNPT Sapphire Theme) |
| `react-router-dom` | `^7.18.3` | Điều hướng SPA & Protected Routes cho 3 phân hệ |
| `axios` | `^1.20.0` | HTTP client gọi REST API (kèm interceptor phân quyền HRM) |
| `recharts` | `^3.10.1` | Biểu đồ trực quan (KPI Kho, Sản xuất theo giờ `ComposedChart`, HRM) |
| `lucide-react` | `^1.43.0` | Bộ icon vector hiện đại |
| `clsx` | `^2.1.1` | Ghép class Tailwind linh hoạt |
| `oxlint` | `^1.79.0` | Linter tốc độ cao |

### 2.3. Backend (`HT QL Kho/BE/package.json` & Root `package.json`)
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
├── api/
│   └── index.js                          # Vercel Serverless Function entry point (/api/*)
├── scripts/
│   └── dev.js                            # Runner Node.js khởi chạy song song BE + FE ở local
├── HT QL Kho/
│   ├── BE/                               # Node.js + Express 5 + Mongoose API
│   │   ├── src/
│   │   │   ├── config/db.js              # Kết nối MongoDB (cache cho Vercel Serverless)
│   │   │   ├── models/index.js           # Định nghĩa 27 Mongoose Schemas & Indexes
│   │   │   ├── routes/
│   │   │   │   ├── warehouse.js          # API Phân hệ Kho (WMS)
│   │   │   │   ├── production.js         # API Phân hệ Sản xuất (MES) + tiến độ 8 giờ/ETA
│   │   │   │   └── hr.js                 # API Phân hệ Nhân sự & Tiền lương (HRM)
│   │   │   ├── utils/helpers.js          # Helpers: ngày ISO, regex, monthSortKey, error handler
│   │   │   ├── seed.js                   # Seed dữ liệu mẫu chuẩn VNPT cho đủ 27 collections
│   │   │   ├── app.js                    # Express app dùng chung cho Local & Vercel + auto-seed
│   │   │   └── server.js                 # HTTP server local (port 8000)
│   │   ├── .env / .env.example / .env.docker
│   │   ├── Dockerfile
│   │   └── package.json
│   └── FE/                               # React 19 + Vite 8 + Tailwind CSS v4
│       ├── public/images/                # Ảnh thương hiệu VNPT Technology (hero, factory, warehouse, devices)
│       ├── src/
│       │   ├── components/
│       │   │   ├── CollapsibleNavGroup.jsx  # Menu accordion dùng chung cho cả 3 sidebar
│       │   │   ├── Sidebar.jsx              # Sidebar Kho (WMS)
│       │   │   ├── ProductionSidebar.jsx    # Sidebar Sản xuất (MES)
│       │   │   ├── HRSidebar.jsx            # Sidebar Nhân sự (HRM)
│       │   │   └── ERPHeader.jsx, VNPTLogo.jsx, StatusBadge.jsx, FefoBadge.jsx, Pagination.jsx
│       │   ├── context/AuthContext.jsx      # Quản lý phiên đăng nhập & phân quyền
│       │   ├── modules/HR/                  # Nhân sự, Phòng ban, Chức vụ, Hợp đồng, Chấm công, Lương, Tài khoản
│       │   ├── pages/
│       │   │   ├── Dashboard.jsx            # Tổng quan Kho thông minh
│       │   │   ├── Inventory/               # Lô tồn kho, FEFO, Cảnh báo, Đề nghị bổ sung
│       │   │   ├── Inbound/                 # Nhập kho NVL & Thành phẩm
│       │   │   ├── Outbound/                # Xuất kho NVL & Điều phối thiết bị VNPT tỉnh/TP
│       │   │   ├── MasterData/              # Danh mục NVL, NCC, Kho, Sản phẩm
│       │   │   ├── Production/              # Lệnh SX, 6 Công đoạn SMT (modal tiến độ giờ), BTP, QC, Bàn giao, Báo cáo
│       │   │   ├── Login.jsx                # Đăng nhập SSO VNPT
│       │   │   └── PortalHome.jsx           # Cổng điều hành 3 phân hệ ERP
│       │   ├── services/api.js & hrApi.js
│       │   ├── App.jsx
│       │   └── index.css                    # Thuần Tailwind CSS v4 (@theme, @layer base, @utility)
│       ├── Dockerfile
│       ├── vercel.json                      # SPA rewrite dự phòng nếu deploy riêng thư mục FE
│       └── package.json
├── package.json                          # Monorepo runner & dependencies cho Vercel Serverless API
├── vercel.json                           # Cấu hình Vercel: /api/* → api/index.js, SPA → index.html
├── docker-compose.yml                    # Stack Docker: mongo:8.0 + Node BE + Nginx FE
├── run_dev.bat                           # Script chạy nhanh Local (Windows)
├── run_docker.bat                        # Script chạy bằng Docker Compose
├── .gitignore
└── README.md
```

---

## 4. Cơ Sở Dữ Liệu MongoDB (`vnpt_erp` — 27 Collections, 193 Seed Docs)

Tất cả chi tiết phiếu (dòng NVL, dòng thiết bị, dòng yêu cầu) được **nhúng trực tiếp (`chiTiets` embedded sub-documents)** chuẩn NoSQL Document Design giúp đọc chứng từ nguyên khối nhanh và giảm join dư thừa.

### 4.1. Phân hệ Nhân sự & Tiền lương (HRM) — 7 Collections
| Collection | Khóa định danh | Mô tả & Trường chính | Số bản ghi mẫu | Indexes nổi bật |
| :--- | :--- | :--- | :---: | :--- |
| `phong_ban` | `maPhongBan` | Danh mục phòng ban/ban điều hành (`tenPhongBan`) | `5` | `unique(maPhongBan)` |
| `chuc_vu` | `maChucVu` | Chức vụ & phụ cấp mặc định (`tenChucVu`, `phuCap`) | `8` | `unique(maChucVu)` |
| `nhan_vien` | `maNV` | Hồ sơ CBNV (`hoTen`, `soDienThoai`, `email`, `trinhDo`, `maPhongBan`, `maChucVu`, `trangThai`) | `10` | `unique(maNV, soDienThoai)` |
| `hop_dong` | `maHopDong` | Hợp đồng lao động (`maNV`, `loaiHopDong`, `ngayHieuLuc`, `ngayHetHan`, `mucLuongCoBan`, `trangThai`) | `10` | `unique(maHopDong)`, `idx(maNV)` |
| `bang_cong` | `maBangCong` | Chấm công tháng (`maNV`, `thang` `MM/YYYY`, `soNgayCong`, `soGioTangCa`, `soNgayNghiPhep`, `trangThai`, `lyDoGiaiTrinh`) | `20` | `unique(maNV, thang)` |
| `bang_luong` | `maBangLuong` | Bảng lương thực nhận (`maNV`, `maBangCong`, `maHopDong`, `luongCoBan`, `phuCap`, `luongTangCa`, `khauTru`, `tongThucNhan`, `trangThai`) | `20` | `unique(maNV, thang)` |
| `tai_khoan` | `maTaiKhoan` | Tài khoản đăng nhập (`maNV`, `matKhau` bcrypt, `vaiTro`, `trangThai`, `phaiDoiMatKhau`) | `10` | `unique(maTaiKhoan, maNV)` |

### 4.2. Phân hệ Quản lý Kho thông minh (WMS) — 11 Collections
| Collection | Khóa định danh | Mô tả & Trường chính | Số bản ghi mẫu | Indexes nổi bật |
| :--- | :--- | :--- | :---: | :--- |
| `kho` | `maKho` | Hệ thống kho (`KHO-HL01`, `KHO-SMT02`, `KHO-MT03`, `KHO-MN04`) | `4` | `unique(maKho)` |
| `loai_nvl` | `maLoaiNVL` | Nhóm linh kiện bán dẫn, quang điện tử, PCB, vỏ, nguồn, bao bì ESD | `6` | `unique(maLoaiNVL)` |
| `nguyen_vat_lieu` | `maNVL` | Danh mục NVL điện tử (`maLoaiNVL`, `tenNVL`, `donVi`, `hanSuDung`) | `10` | `unique(maNVL)`, `idx(maLoaiNVL)` |
| `nha_cung_cap` | `maNCC` | Đối tác cung ứng (Qualcomm, Sumitomo, Meiko, Samsung, Foxconn, Delta…) | `8` | `unique(maNCC)` |
| `san_pham` | `maSanPham` | Thiết bị viễn thông VNPT (Modem ONT, Mesh Wi-Fi 6, 5G CPE, SmartBox, SFP+…) | `8` | `unique(maSanPham)` |
| `ton_kho` | `maTonKho` | Tồn kho theo lô & hạn dùng FEFO (`maKho`, `maSP`/`maSanPham`, `maNVL`, `soLuongNhap`, `soLuongTonHienTai`, `tongDungTichQuyDoi`, `hanSuDung`, `trangThai`) | `12` | `unique(maTonKho)`, `idx(maKho, hanSuDung)` |
| `phieu_nhap_nvl` | `maPhieuNhapNVL` | Phiếu nhập linh kiện từ NCC (**embedded** `chiTiets[]`) | `4` | `unique(maPhieuNhapNVL)`, `idx(maNCC)` |
| `phieu_nhap_sp` | `maPhieuNhapSP` | Phiếu nhập thành phẩm từ nhà máy (`maPhieuYCXSP`, **embedded** `chiTiets[]`) | `2` | `unique(maPhieuNhapSP)` |
| `phieu_xuat_nvl` | `maPhieuXuatNVL` | Phiếu xuất NVL cho dây chuyền SMT (`maPhieuYeuCauNVL`, **embedded** `chiTiets[]`) | `3` | `unique(maPhieuXuatNVL)` |
| `phieu_xuat_sp` | `maPhieuXuatSP` | Phiếu điều phối thiết bị cho VNPT tỉnh/TP (`donViNhan`, **embedded** `chiTiets[]`) | `4` | `unique(maPhieuXuatSP)` |
| `de_nghi_bo_sung_sp` | `maDeNghi` | Đề nghị sản xuất bổ sung khi tồn kho thấp (`maSanPham`, `maKho`, `soLuong`, `ngayCanHang`) | `3` | `unique(maDeNghi)` |

### 4.3. Phân hệ Quản lý Sản xuất (MES) — 9 Collections
| Collection | Khóa định danh | Mô tả & Trường chính | Số bản ghi mẫu | Indexes nổi bật |
| :--- | :--- | :--- | :---: | :--- |
| `lenh_san_xuat` | `maLenh` | Lệnh sản xuất thiết bị (`tenLenh`, `ngayTaoLenh`, `trangThai`, **embedded** `chiTiets[]`) | `6` | `unique(maLenh)` |
| `cong_doan` | `maCongDoan` | 6 công đoạn SMT/Reflow/AOI/Firmware/Burn-in/ESD (`maLenh`, `khau`, `chiPhi`, `nhanCong`, `trangThai`) | `16` | `unique(maCongDoan)`, `idx(maLenh)` |
| `ban_thanh_pham` | `maBTP` | Bán thành phẩm bo mạch PCBA giữa các công đoạn (`maCongDoan`, `soLuong`, `donVi: "Bo mạch"`) | `5` | `unique(maBTP)`, `idx(maCongDoan)` |
| `phieu_yeu_cau_nvl` | `maPhieuYCNVL` | Yêu cầu cấp phát linh kiện cho lệnh SX (**embedded** `chiTiets[]`) | `4` | `unique(maPhieuYCNVL)`, `idx(maLenh)` |
| `phieu_yeu_cau_btp` | `maPhieuYCBTP` | Phiếu bàn giao BTP giữa các công đoạn (**embedded** `chiTiets[]`) | `3` | `unique(maPhieuYCBTP)` |
| `tien_do_san_xuat` | `maTienDoSX` | Nhật ký tiến độ sản xuất theo ngày (**embedded** `chiTiets[]`) | `4` | `unique(maTienDoSX)` |
| `phieu_nghiem_thu` | `maPhieuNghiemThu` | Biên bản kiểm định QA/QC (`tongSoLuongSanPham`, `tongSoLuongDat`, `tongSoLuongKhongDat`) | `3` | `unique(maPhieuNghiemThu)`, `idx(maLenh)` |
| `phieu_san_xuat_bu` | `maPhieuBu` | Phiếu sản xuất bù / rework khi QC phát hiện lỗi (`maPhieuNghiemThu`, `soLuongKhongDat`) | `2` | `unique(maPhieuBu)`, `idx(maLenh)` |
| `phieu_yeu_cau_xuat_sp` | `maPhieuYCXSP` | Phiếu bàn giao thành phẩm đạt QC sang Kho tổng (**embedded** `chiTiets[]`) | `3` | `unique(maPhieuYCXSP)`, `idx(maPhieuNghiemThu)` |

---

## 5. Tổng Quan REST API Endpoints

| Nhóm | Prefix | Các endpoint tiêu biểu |
| :--- | :--- | :--- |
| **Health Check** | `/api/health` | `GET /api/health` (Ping MongoDB + runtime + đếm documents đủ 27 collections) |
| **Kho (WMS)** | `/api/warehouse` | `master-data/{materials,material-types,products,suppliers,warehouses,staff}`, `inventory`, `inventory/fefo-suggestions`, `inventory/alerts/{near-expiry,low-stock}`, `inventory/locations/{products,materials}`, `inventory/replenishments`, `inbound/{raw-materials,products}` (`approve`/`reject`/`complete`), `outbound/{raw-materials,products}` (`approve`/`reject`/`complete`), `reports/{summary,audit-trail/:maTonKho}` |
| **Sản xuất (MES)** | `/api/production` | `products`, `dashboard`, `reports/{volume,efficiency,quality}`, `orders` (`approve`/`reject`/`complete`), `stages` (kèm `progress` 8 giờ & ETA; `start`/`complete`/`incident`/`resume`/`assign`), `material-requests` (`/availability`, `/:id/status`), `semi-finished`, `btp-transfers`, `progress-logs`, `qc-reports`, `compensations`, `handovers`, `handover-warehouse`, `warehouse-replenishments` |
| **Nhân sự (HRM)** | `/api/hr` | `dashboard` (schema chuẩn `tongNhanVien`, `coCauPhongBan`, `nhanVienMoi`…), `reports/{staff,payroll}`, `employees`, `departments`, `positions`, `contracts`, `timesheets` (`/lock`, mặc định `12/2026`), `payroll` (`/calculate`, `/lock`, `/unlock`, `/export`, mặc định `12/2026`), `accounts` (`/toggle-lock`, `/assign-role`), `auth/{login,change-password}` |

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

## 7. Hướng Dẫn Cài Đặt, Chạy Local & Deploy Vercel

### Cách 1: Dùng ngay bản Online (Vercel + MongoDB Atlas)
- Truy cập trực tiếp: **[https://vnpt-erp.vercel.app](https://vnpt-erp.vercel.app)**
- Kiểm tra kết nối DB cloud: **[https://vnpt-erp.vercel.app/api/health](https://vnpt-erp.vercel.app/api/health)**
- Tự triển khai bản sao riêng trên Vercel:
  1. Fork/Import repo vào [vercel.com/new](https://vercel.com/new).
  2. Bật **Network Access → `0.0.0.0/0`** trên MongoDB Atlas.
  3. Thêm biến môi trường trên Vercel:
     ```env
     MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/vnpt_erp?retryWrites=true&w=majority
     ```
     *(Lưu ý: URL-encode ký tự đặc biệt trong mật khẩu, ví dụ `@` → `%40`. Không bao giờ commit mật khẩu thật lên Git.)*
  4. **Deploy / Redeploy** — lần gọi API đầu tiên sẽ tự động seed đủ **27 collections / 193 documents**.

### Cách 2: Chạy trực tiếp trên máy Local (từ thư mục gốc)
**Yêu cầu:** Node.js `>= 18` và MongoDB Server đang chạy trên `127.0.0.1:27017`.

```bash
# Cài đặt toàn bộ dependencies (Root + BE + FE)
npm run install:all

# Nạp dữ liệu mẫu vào MongoDB local (chỉ cần chạy lần đầu)
npm run seed

# Chạy đồng thời cả Backend (port 8000) & Frontend (port 5173)
npm run dev
```

Hoặc trên Windows double-click file **`run_dev.bat`**. Mở **MongoDB Compass** kết nối `mongodb://127.0.0.1:27017` → database **`vnpt_erp`** để theo dõi dữ liệu cập nhật trực tiếp.

### Cách 3: Chạy bằng Docker Compose
```bash
docker compose up -d --build
docker compose exec be npm run seed
```
- **Frontend (Nginx):** `http://localhost:3000`
- **Backend API:** `http://localhost:8000`
- **MongoDB:** `localhost:27017`

---

## 8. Kết Quả Kiểm Thử Tích Hợp (Local & Live Vercel Production)

| Môi trường kiểm thử | Bộ test | Kết quả | Nội dung đã xác nhận |
| :--- | :--- | :---: | :--- |
| **Frontend Build** | `npm run build` (`vite build`) | **PASS** | `2,530 modules transformed`, `0 errors`, Tailwind CSS v4 sạch |
| **Local MongoDB 9.0** | `test_mongodb_e2e.mjs` | **`79 / 79 PASS`** | Đầy đủ CRUD, nhập/xuất kho nguyên tử `$inc`, duyệt LSX sinh 6 công đoạn + `YCNVL`, QC validation `422` & tự sinh bù/bàn giao, `bcryptjs`, `HR-BR06`, `HR-BR08` |
| **Live Vercel + MongoDB Atlas** | `test_vercel_live.mjs` | **`61 / 61 PASS`** | `https://vnpt-erp.vercel.app/` (`200 OK`), `/api/health` (`200 OK`, `27` collections, `193` docs), CRUD thật trên Atlas (đã dọn sạch dữ liệu test), tiến độ công đoạn 8 giờ & ETA, HRM Dashboard/Reports/Timesheets/Payroll/Export `12/2026`, `bcryptjs` login |
