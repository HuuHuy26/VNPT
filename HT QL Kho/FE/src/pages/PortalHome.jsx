import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Boxes,
  Factory,
  Users,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  ChevronRight,
  Cpu,
  Radio,
  Wifi,
  Server,
  Building2,
  PhoneCall,
  Mail,
  PackageCheck,
  Globe,
  LogOut,
} from 'lucide-react';
import VNPTLogo from '../components/VNPTLogo';
import { useAuth } from '../context/AuthContext';

export default function PortalHome() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [activeCategory, setActiveCategory] = useState('all');

  // CHỈ GIỮ 3 PHÂN HỆ CỐT LÕI: KHO - SẢN XUẤT - NHÂN SỰ
  const erpModules = [
    {
      id: 'warehouse',
      title: 'Phân Hệ Quản Lý Kho Thông Minh (WMS)',
      subtitle: 'Kho Thiết Bị Số & Lô Linh Kiện',
      desc: 'Quản trị tồn kho linh kiện bán dẫn Cleanroom & thiết bị viễn thông theo Lô (Batch/Serial), gợi ý xuất kho thông minh FEFO, cảnh báo định mức an toàn và điều phối thiết bị tới 63 VNPT Tỉnh/TP.',
      icon: Boxes,
      image: '/images/vnpt-warehouse.jpg',
      badge: 'ĐANG HOẠT ĐỘNG',
      gradient: 'from-[#0052A5] to-[#0088E8]',
      path: '/warehouse',
      stats: '16 Bảng CSDL · 29 API Endpoints',
      highlights: [
        'Quản lý Lô linh kiện SMT & Thiết bị iGate',
        'Thuật toán ưu tiên lô FEFO & Cảnh báo tồn',
        'Điều phối trực tiếp tới các đơn vị VNPT',
      ],
    },
    {
      id: 'production',
      title: 'Phân Hệ Quản Lý Sản Xuất (MES)',
      subtitle: 'Nhà Máy Công Nghệ Cao Hòa Lạc',
      desc: 'Điều hành toàn trình Lệnh sản xuất thiết bị viễn thông qua 6 công đoạn chuẩn quốc tế: Kiểm định IQC, Gắn chip tự động SMT, Hàn Reflow & AOI, Nạp Firmware VNPT OS, Đo kiểm sóng RF/Quang và Đóng gói.',
      icon: Factory,
      image: '/images/vnpt-factory.jpg',
      badge: 'ĐANG HOẠT ĐỘNG',
      gradient: 'from-[#0066CC] to-[#00AEEF]',
      path: '/production',
      stats: '13 Bảng CSDL · 6 Công Đoạn SMT',
      highlights: [
        'Điều độ Lệnh sản xuất & Dây chuyền SMT',
        'Theo dõi Bo mạch PCBA bán thành phẩm',
        'Nghiệm thu quang/RF QCVN & Bàn giao Kho',
      ],
    },
    {
      id: 'hr',
      title: 'Phân Hệ Quản Lý Nhân Sự (HRM)',
      subtitle: 'Đội Ngũ Kỹ Sư Công Nghệ Số',
      desc: 'Quản trị toàn diện hồ sơ Cán bộ Nhân viên & Kỹ sư R&D/SMT, cơ cấu Ban/Trung tâm trực thuộc VNPT, Hợp đồng lao động, Bảng chấm công ca trực nhà máy, Tính lương tự động và Phân quyền SSO.',
      icon: Users,
      image: '/images/vnpt-hero.jpg',
      badge: 'ĐANG HOẠT ĐỘNG',
      gradient: 'from-[#041E42] to-[#0052A5]',
      path: '/hr',
      stats: '7 Bảng CSDL · 24 Nghiệp Vụ Chuẩn',
      highlights: [
        'Hồ sơ kỹ sư & Cơ cấu Trung tâm/Nhà máy',
        'Chấm công ca trực & Tăng ca dây chuyền',
        'Tính lương, BHXH tự động & Tài khoản SSO',
      ],
    },
  ];

  const showcaseProducts = [
    {
      id: 'sp1',
      name: 'Modem Quang GPON ONT iGate GW040-H',
      category: 'fiber',
      categoryName: 'Băng rộng Cáp quang',
      icon: Server,
      tag: 'Chủ lực FiberVNN',
      tagColor: 'bg-[#0052A5] text-white',
      desc: 'Thiết bị đầu cuối quang GPON tốc độ 2.5Gbps, tích hợp Wi-Fi băng tần kép và quản lý từ xa qua nền tảng ONE Telco.',
      price: '850.000 đ / Thiết bị',
      code: 'SP001',
    },
    {
      id: 'sp2',
      name: 'Thiết Bị Mesh Wi-Fi 6 iGate EW12ST',
      category: 'wifi6',
      categoryName: 'Hệ sinh thái Wi-Fi 6',
      icon: Wifi,
      tag: 'Chuẩn AX1800',
      tagColor: 'bg-[#00AEEF] text-white',
      desc: 'Hệ thống Wi-Fi Mesh chuẩn AX1800 phủ sóng liền mạch không điểm chết, độ trễ cực thấp cho SmartHome & doanh nghiệp.',
      price: '1.150.000 đ / Thiết bị',
      code: 'SP002',
    },
    {
      id: 'sp3',
      name: 'Thiết Bị Định Tuyến 5G CPE Outdoor iGate',
      category: '5g',
      categoryName: 'Hạ tầng 5G & Trạm',
      icon: Radio,
      tag: 'Công nghệ 5G NR',
      tagColor: 'bg-indigo-600 text-white',
      desc: 'Thu phát sóng 5G Sub-6GHz tốc độ Multi-Gigabit chuẩn kháng nước IP67 chuyên dụng cho trạm viễn thông và khu công nghiệp.',
      price: '4.850.000 đ / Thiết bị',
      code: 'SP005',
    },
    {
      id: 'sp4',
      name: 'Đầu Thu Truyền Hình MyTV SmartBox 2 4K',
      category: 'iot',
      categoryName: 'Truyền hình & IoT',
      icon: Cpu,
      tag: '4K HDR10+ Voice',
      tagColor: 'bg-emerald-600 text-white',
      desc: 'Thiết bị giải trí số Android TV 4K tích hợp trợ lý giọng nói tiếng Việt và gần 200 kênh truyền hình số MyTV.',
      price: '1.290.000 đ / Bộ',
      code: 'SP004',
    },
  ];

  const filteredProducts =
    activeCategory === 'all'
      ? showcaseProducts
      : showcaseProducts.filter((p) => p.category === activeCategory);

  return (
    <div className="min-h-screen bg-[#F3F7FC] text-[#0F172A] font-sans flex flex-col selection:bg-[#0066CC] selection:text-white">
      {/* 1. TOP DIGITAL INFRASTRUCTURE BAR */}
      <div className="bg-[#041E42] text-cyan-100 border-b border-white/10 px-4 sm:px-8 py-2 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-[#00AEEF] animate-pulse" />
            <span className="tracking-wider uppercase font-semibold text-[11px]">
              TẬP ĐOÀN BƯU CHÍNH VIỄN THÔNG VIỆT NAM (VNPT) · NỀN TẢNG QUẢN TRỊ SỐ HỢP NHẤT
            </span>
          </div>
          <div className="flex items-center gap-5 text-[11px] font-medium">
            <a href="#erp-hub" className="hover:text-[#00AEEF] transition-colors hidden md:inline">
              3 Phân hệ Cốt lõi
            </a>
            <a href="#products" className="hover:text-[#00AEEF] transition-colors hidden sm:inline">
              Thiết bị Make in Vietnam
            </a>
            <a href="#infrastructure" className="hover:text-[#00AEEF] transition-colors hidden md:inline">
              Tổ hợp Hòa Lạc
            </a>
            {user && (
              <div className="flex items-center gap-2 pl-3 border-l border-white/15">
                <span className="text-white font-bold">{user.hoTen}</span>
                <button
                  onClick={() => {
                    logout();
                    navigate('/login');
                  }}
                  title="Đăng xuất"
                  className="text-cyan-300 hover:text-red-300 transition cursor-pointer p-0.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. MAIN NAVIGATION HEADER */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#DCE6F2] shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-20 flex items-center justify-between">
          <div onClick={() => navigate('/')} className="cursor-pointer py-2">
            <VNPTLogo className="h-11" />
          </div>

          <nav className="hidden lg:flex items-center gap-7 text-[13px] font-bold tracking-wide uppercase text-slate-700">
            <a href="#erp-hub" className="text-[#0052A5] font-extrabold flex items-center gap-1.5">
              <span>Trung Tâm ERP</span>
              <span className="bg-[#00AEEF] text-white text-[9px] px-2 py-0.5 rounded-full uppercase font-mono">
                3 Modules
              </span>
            </a>
            <button
              onClick={() => navigate('/warehouse')}
              className="hover:text-[#0066CC] transition-colors uppercase cursor-pointer"
            >
              Kho Thông Minh
            </button>
            <button
              onClick={() => navigate('/production')}
              className="hover:text-[#0066CC] transition-colors uppercase cursor-pointer"
            >
              Sản Xuất SMT
            </button>
            <button
              onClick={() => navigate('/hr')}
              className="hover:text-[#0066CC] transition-colors uppercase cursor-pointer"
            >
              Nhân Sự HRM
            </button>
            <a href="#products" className="hover:text-[#0066CC] transition-colors">
              Thiết Bị Số
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/warehouse')}
              className="bg-gradient-to-r from-[#0052A5] via-[#0066CC] to-[#00AEEF] hover:opacity-95 text-white px-5 sm:px-6 py-2.5 rounded-full font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-[#0066CC]/25 flex items-center gap-2 cursor-pointer hover:scale-[1.02]"
            >
              <span>Điều Hành Ngay</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* 3. HERO BANNER SECTION WITH CUSTOM VNPT 3D ECOSYSTEM ARTWORK */}
      <section className="relative overflow-hidden vnpt-mesh-bg text-white py-16 lg:py-24 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Hero Copy */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-cyan-300/30 px-4 py-1.5 rounded-full text-xs font-mono uppercase tracking-widest text-cyan-200">
              <Sparkles className="w-3.5 h-3.5 text-[#00AEEF]" />
              <span>VNPT TECHNOLOGY · MAKE IN VIETNAM</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-black tracking-tight leading-[1.14] font-display">
              Hệ Sinh Thái Quản Trị Số{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-200 to-white">
                VNPT Enterprise ERP
              </span>
            </h1>

            <p className="text-cyan-100/90 text-sm sm:text-base leading-relaxed max-w-2xl">
              Kết nối xuyên suốt chuỗi giá trị công nghệ cao của Tập đoàn Bưu chính Viễn thông Việt Nam: từ{' '}
              <strong className="text-white">Kho linh kiện bán dẫn Cleanroom</strong>,{' '}
              <strong className="text-white">Nhà máy sản xuất thiết bị viễn thông SMT Hòa Lạc</strong> đến{' '}
              <strong className="text-white">Quản trị đội ngũ kỹ sư công nghệ số</strong> trên một cơ sở dữ liệu duy nhất.
            </p>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <span className="vnpt-glass px-3.5 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 text-cyan-100">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#00AEEF]" /> Chuẩn dây chuyền SMT & AOI Quốc tế
              </span>
              <span className="vnpt-glass px-3.5 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 text-cyan-100">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#00AEEF]" /> Kiểm soát lô linh kiện ESD & FEFO
              </span>
              <span className="vnpt-glass px-3.5 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 text-cyan-100">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#00AEEF]" /> Hạ tầng 5G · GPON · Wi-Fi 6
              </span>
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-3.5">
              <button
                onClick={() => navigate('/warehouse')}
                className="bg-white text-[#0052A5] hover:bg-cyan-50 px-6 py-3.5 rounded-full font-extrabold text-xs uppercase tracking-wider transition-all shadow-xl flex items-center gap-2 cursor-pointer hover:scale-105"
              >
                <Boxes className="w-4 h-4 text-[#0066CC]" />
                <span>Vào Phân Hệ Kho</span>
              </button>

              <button
                onClick={() => navigate('/production')}
                className="bg-[#00AEEF] hover:bg-[#0098D4] text-white px-6 py-3.5 rounded-full font-extrabold text-xs uppercase tracking-wider transition-all shadow-lg shadow-[#00AEEF]/30 flex items-center gap-2 cursor-pointer hover:scale-105"
              >
                <Factory className="w-4 h-4" />
                <span>Nhà Máy Sản Xuất</span>
              </button>

              <button
                onClick={() => navigate('/hr')}
                className="vnpt-glass hover:bg-white/20 text-white px-6 py-3.5 rounded-full font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer"
              >
                <Users className="w-4 h-4 text-cyan-300" />
                <span>Nhân Sự & Lương</span>
              </button>
            </div>
          </div>

          {/* Right Hero Visual Card */}
          <div className="lg:col-span-5">
            <div className="relative rounded-3xl p-2 vnpt-glass shadow-2xl">
              <img
                src="/images/vnpt-hero.jpg"
                alt="Hệ sinh thái Hạ tầng số & Sản xuất thông minh VNPT"
                className="w-full h-72 sm:h-80 object-cover rounded-2xl"
              />
              <div className="absolute bottom-5 left-5 right-5 vnpt-glass rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-widest text-cyan-300 font-bold">
                    TRẠNG THÁI HỆ THỐNG
                  </div>
                  <div className="text-sm font-extrabold text-white mt-0.5">
                    Đồng bộ Thời gian thực 3 Phân hệ
                  </div>
                </div>
                <span className="bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[11px] font-mono font-bold px-3 py-1 rounded-full">
                  ONLINE 99.99%
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. KEY VNPT ENTERPRISE METRICS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 -mt-8 relative z-20 mb-14 w-full">
        <div className="bg-white rounded-3xl border border-[#DCE6F2] shadow-lg shadow-[#0052A5]/5 p-6 sm:p-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="space-y-1.5 border-r border-slate-100 last:border-none pr-4">
            <div className="text-2xl sm:text-3xl font-black text-[#0052A5] font-display">63 Tỉnh/TP</div>
            <div className="text-xs font-bold text-slate-800 uppercase tracking-wide">Mạng Lưới Hạ Tầng Số</div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Điều phối thiết bị đầu cuối quang & trạm 5G trên toàn quốc.
            </p>
          </div>

          <div className="space-y-1.5 border-r border-slate-100 last:border-none pr-4">
            <div className="text-2xl sm:text-3xl font-black text-[#0066CC] font-display">2.5 Triệu+</div>
            <div className="text-xs font-bold text-slate-800 uppercase tracking-wide">Thiết Bị Xuất Xưởng/Năm</div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Tổ hợp nhà máy SMT tự động hóa cao tại KCN Hòa Lạc.
            </p>
          </div>

          <div className="space-y-1.5 border-r border-slate-100 last:border-none pr-4">
            <div className="text-2xl sm:text-3xl font-black text-[#00AEEF] font-display">3 Phân Hệ</div>
            <div className="text-xs font-bold text-slate-800 uppercase tracking-wide">Kho · Sản Xuất · Nhân Sự</div>
            <p className="text-xs text-slate-500 leading-relaxed">
              36 bảng nghiệp vụ CSDL tinh gọn, chuẩn hóa 100% luồng dữ liệu.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="text-2xl sm:text-3xl font-black text-emerald-600 font-display">ISO / QCVN</div>
            <div className="text-xs font-bold text-slate-800 uppercase tracking-wide">Chuẩn Kiểm Định Quốc Gia</div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Đạt chứng nhận QCVN Bộ TT&TT, Wi-Fi Alliance & RoHS.
            </p>
          </div>
        </div>
      </section>

      {/* 5. CORE 3 ERP SUBSYSTEMS HUB */}
      <section id="erp-hub" className="max-w-7xl mx-auto px-4 sm:px-8 py-6 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-2 text-[#0066CC] font-mono text-xs font-bold uppercase tracking-widest">
              <Building2 className="w-4 h-4 text-[#00AEEF]" />
              <span>KIẾN TRÚC ERP TINH GỌN & CHUYÊN SÂU</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-[#041E42] font-display tracking-tight uppercase">
              Cổng Điều Hành 3 Phân Hệ Cốt Lõi VNPT
            </h2>
            <p className="text-slate-600 text-sm sm:text-base max-w-2xl">
              Tập trung tối đa vào chuỗi cung ứng vật tư, sản xuất thiết bị công nghệ cao và quản trị nguồn nhân lực kỹ thuật số.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono uppercase text-slate-500">CSDL Hợp nhất:</span>
            <span className="bg-[#EBF5FF] border border-[#0066CC]/25 text-[#0052A5] px-3.5 py-1.5 rounded-full text-xs font-bold font-mono">
              quanly_erp · 3 Phân hệ
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          {erpModules.map((module) => {
            const Icon = module.icon;
            return (
              <div
                key={module.id}
                onClick={() => navigate(module.path)}
                className="group bg-white rounded-3xl border border-[#DCE6F2] hover:border-[#0066CC] transition-all duration-300 overflow-hidden flex flex-col justify-between cursor-pointer shadow-xs hover:shadow-2xl hover:shadow-[#0052A5]/12 hover:-translate-y-1.5"
              >
                <div>
                  {/* Card Visual Image Header */}
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={module.image}
                      alt={module.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#041E42]/85 via-[#041E42]/30 to-transparent" />
                    <div className="absolute top-3.5 right-3.5">
                      <span className="text-[10px] font-bold px-3 py-1 rounded-full tracking-wider font-mono bg-emerald-500 text-white shadow-sm">
                        {module.badge}
                      </span>
                    </div>
                    <div className="absolute bottom-3.5 left-4 right-4 flex items-center gap-3">
                      <div
                        className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${module.gradient} text-white flex items-center justify-center shadow-lg shrink-0`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-[10.5px] font-mono font-bold uppercase text-cyan-300 tracking-wider">
                          {module.subtitle}
                        </div>
                        <h3 className="text-base font-extrabold text-white leading-snug font-display">
                          {module.title}
                        </h3>
                      </div>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-6 space-y-4">
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{module.desc}</p>

                    <div className="space-y-2 pt-3 border-t border-slate-100">
                      {module.highlights.map((h, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-slate-700 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#00AEEF] shrink-0" />
                          <span>{h}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="px-6 py-4 bg-[#F8FBFF] border-t border-[#DCE6F2] flex items-center justify-between">
                  <span className="text-[11px] font-mono text-slate-500 font-semibold">{module.stats}</span>
                  <div className="flex items-center gap-1.5 text-[#0052A5] text-xs font-extrabold uppercase tracking-wider group-hover:text-[#00AEEF] transition-colors">
                    <span>Mở Phân Hệ</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. FLAGSHIP VNPT TELECOM DEVICES SHOWCASE */}
      <section id="products" className="max-w-7xl mx-auto px-4 sm:px-8 py-16 w-full">
        <div className="bg-white rounded-3xl border border-[#DCE6F2] p-6 sm:p-10 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-10">
            <div className="lg:col-span-7 space-y-2">
              <div className="text-xs font-mono font-bold uppercase text-[#0066CC] tracking-widest">
                DANH MỤC THIẾT BỊ VIỄN THÔNG MAKE IN VIETNAM
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#041E42] font-display uppercase tracking-tight">
                Thiết Bị Công Nghệ Chủ Lực VNPT iGate & MyTV
              </h2>
              <p className="text-slate-500 text-sm leading-relaxed">
                Được nghiên cứu, sản xuất trực tiếp trên dây chuyền SMT Hòa Lạc và quản lý tồn kho theo Lô/Serial tại Phân hệ Kho Thông Minh.
              </p>

              <div className="flex flex-wrap gap-2 pt-3">
                {[
                  { id: 'all', name: 'Tất Cả Thiết Bị' },
                  { id: 'fiber', name: 'Quang GPON' },
                  { id: 'wifi6', name: 'Mesh Wi-Fi 6' },
                  { id: '5g', name: 'Thiết Bị 5G' },
                  { id: 'iot', name: 'SmartBox & IoT' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveCategory(tab.id)}
                    className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      activeCategory === tab.id
                        ? 'bg-gradient-to-r from-[#0052A5] to-[#0077E6] text-white shadow-sm'
                        : 'bg-[#F3F7FC] text-slate-600 hover:bg-[#EBF5FF] hover:text-[#0052A5]'
                    }`}
                  >
                    {tab.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-[#DCE6F2] shadow-sm">
                <img
                  src="/images/vnpt-devices.jpg"
                  alt="Dòng sản phẩm thiết bị viễn thông VNPT iGate"
                  className="w-full h-48 object-cover"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map((p) => {
              const DeviceIcon = p.icon;
              return (
                <div
                  key={p.id}
                  className="bg-[#F8FBFF] border border-[#DCE6F2] rounded-2xl p-5 flex flex-col justify-between hover:border-[#0066CC] hover:bg-white transition-all group shadow-2xs hover:shadow-lg"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold uppercase text-slate-400">
                        MÃ SP: {p.code}
                      </span>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${p.tagColor}`}>
                        {p.tag}
                      </span>
                    </div>

                    <div className="h-24 bg-gradient-to-br from-[#EBF5FF] to-cyan-50 rounded-xl flex items-center justify-center p-4 group-hover:scale-[1.02] transition-transform border border-[#0066CC]/10">
                      <DeviceIcon className="w-11 h-11 text-[#0066CC]/70 group-hover:text-[#0052A5] transition-colors" />
                    </div>

                    <div>
                      <span className="text-[11px] font-mono text-[#0066CC] font-bold uppercase">
                        {p.categoryName}
                      </span>
                      <h4 className="text-sm font-extrabold text-[#041E42] group-hover:text-[#0066CC] transition-colors leading-snug mt-0.5">
                        {p.name}
                      </h4>
                      <p className="text-xs text-slate-500 mt-2 leading-relaxed line-clamp-3">{p.desc}</p>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-[#DCE6F2] flex items-center justify-between">
                    <div className="text-xs font-extrabold text-[#0052A5]">{p.price}</div>
                    <button
                      onClick={() => navigate('/warehouse/master-data/products')}
                      className="text-xs font-bold text-slate-600 group-hover:text-[#0066CC] flex items-center gap-1 cursor-pointer"
                    >
                      <span>Tồn Kho</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 text-center">
            <button
              onClick={() => navigate('/warehouse/master-data/products')}
              className="inline-flex items-center gap-2 text-xs font-bold font-mono uppercase tracking-wider text-[#0052A5] hover:text-white bg-[#EBF5FF] hover:bg-[#0066CC] border border-[#0066CC]/25 px-6 py-3 rounded-full transition-all cursor-pointer"
            >
              <PackageCheck className="w-4 h-4" />
              <span>Xem Toàn Bộ Danh Mục Thiết Bị & Linh Kiện Trong Kho</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* 7. HOA LAC HIGH-TECH INFRASTRUCTURE SECTION */}
      <section id="infrastructure" className="bg-gradient-to-br from-[#041E42] via-[#062C63] to-[#0052A5] text-white py-16 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-cyan-300/30 px-3.5 py-1 rounded-full text-xs font-mono uppercase tracking-widest text-cyan-200">
              <ShieldCheck className="w-4 h-4 text-[#00AEEF]" />
              <span>TỔ HỢP CÔNG NGHỆ CAO HÒA LẠC</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight font-display leading-tight">
              Tiên Phong Làm Chủ Công Nghệ & Hạ Tầng Số Việt Nam
            </h2>

            <p className="text-cyan-100/90 text-sm sm:text-base leading-relaxed">
              Hệ thống ERP hợp nhất giúp VNPT tự động hóa khép kín từ khâu tiếp nhận linh kiện vi mạch bán dẫn quốc tế, điều độ dây chuyền robot gắn chip SMT, đo kiểm quang học AOI cho tới cấp phát thiết bị đầu cuối cho mạng lưới viễn thông trên khắp cả nước.
            </p>

            <div className="rounded-2xl overflow-hidden border border-white/15 shadow-xl">
              <img
                src="/images/vnpt-factory.jpg"
                alt="Dây chuyền sản xuất điện tử SMT VNPT Hòa Lạc"
                className="w-full h-56 object-cover"
              />
            </div>
          </div>

          <div className="vnpt-glass rounded-3xl p-8 space-y-6">
            <h3 className="text-xl font-bold font-display uppercase tracking-wide text-white flex items-center gap-2">
              <Globe className="w-5 h-5 text-[#00AEEF]" />
              <span>Liên Thông Luồng Nghiệp Vụ 3 Phân Hệ</span>
            </h3>

            <div className="space-y-4 text-sm text-cyan-100">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#00AEEF] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block font-semibold">Kho Linh Kiện ↔ Nhà Máy Sản Xuất SMT:</strong>
                  Lệnh sản xuất tự động phát sinh Phiếu yêu cầu linh kiện; Kho cấp phát khay chip ESD theo lô ưu tiên FEFO và trừ tồn tức thì.
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#00AEEF] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block font-semibold">Kiểm Định QA/QC ↔ Nhập Kho & Điều Phối VNPT Tỉnh/TP:</strong>
                  Thiết bị đạt đo kiểm sóng RF/Quang tự động sinh phiếu bàn giao về Kho Tổng Hòa Lạc, sẵn sàng điều phối cho VNPT Hà Nội, TP.HCM, Đà Nẵng và VNPT-Net.
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#00AEEF] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block font-semibold">Quản Trị Nhân Lực & Phân Quyền Xuyên Suốt:</strong>
                  Mọi chứng từ nhập xuất kho, công đoạn vận hành SMT và biên bản QC đều gắn định danh kỹ sư phụ trách cùng hệ thống chấm công – tính lương minh bạch.
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => navigate('/production')}
                className="w-full bg-gradient-to-r from-[#00AEEF] to-[#0077E6] hover:opacity-95 text-white font-extrabold py-3.5 rounded-full text-xs uppercase tracking-wider transition-all shadow-lg cursor-pointer"
              >
                Khám Phá Dây Chuyền Sản Xuất Thông Minh
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 8. OFFICIAL VNPT FOOTER */}
      <footer className="bg-[#02132B] text-white pt-14 pb-10 px-4 sm:px-8 border-t border-white/10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="lg:col-span-2 space-y-4">
            <VNPTLogo variant="light" className="h-11" />
            <p className="text-xs text-cyan-100/75 leading-relaxed max-w-md pt-1">
              <strong>TẬP ĐOÀN BƯU CHÍNH VIỄN THÔNG VIỆT NAM (VNPT)</strong>
              <br />
              Trụ sở chính: Tòa nhà VNPT, Số 57 Huỳnh Thúc Kháng, Phường Láng Hạ, Quận Đống Đa, Thành phố Hà Nội.
              <br />
              Tổ hợp Sản xuất & Kho Tổng: Khu Công Nghệ Cao Hòa Lạc, Thạch Thất, Hà Nội.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-cyan-200">
              <span className="flex items-center gap-1.5">
                <PhoneCall className="w-3.5 h-3.5 text-[#00AEEF]" /> 1800 1166
              </span>
              <span className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#00AEEF]" /> cskh@vnpt.vn
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-xs font-mono uppercase tracking-widest text-[#00AEEF]">
              3 Phân Hệ ERP
            </h4>
            <ul className="space-y-2 text-xs text-cyan-100/80">
              <li>
                <button onClick={() => navigate('/warehouse')} className="hover:text-white transition-colors cursor-pointer">
                  Quản Lý Kho Thông Minh (WMS)
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/production')} className="hover:text-white transition-colors cursor-pointer">
                  Quản Lý Sản Xuất SMT (MES)
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/hr')} className="hover:text-white transition-colors cursor-pointer">
                  Quản Lý Nhân Sự & Lương (HRM)
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-xs font-mono uppercase tracking-widest text-[#00AEEF]">
              Tiêu Chuẩn Kỹ Thuật
            </h4>
            <ul className="space-y-2 text-xs text-cyan-100/80">
              <li>Phòng sạch điện tử ESD & SMT</li>
              <li>Kiểm tra quang học tự động AOI</li>
              <li>Quy chuẩn kỹ thuật QCVN / BTTTT</li>
              <li>Quản lý chất lượng ISO 9001 & ISO 27001</li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto border-t border-white/10 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-cyan-200/50 font-mono">
          <div>© {new Date().getFullYear()} TẬP ĐOÀN BƯU CHÍNH VIỄN THÔNG VIỆT NAM (VNPT) · ENTERPRISE ERP.</div>
          <div className="uppercase tracking-wider text-[11px]">VNPT REAL LIFE · DIGITAL INFRASTRUCTURE</div>
        </div>
      </footer>
    </div>
  );
}
