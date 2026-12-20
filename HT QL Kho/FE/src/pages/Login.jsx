import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import VNPTLogo from '../components/VNPTLogo';
import {
  ShieldCheck,
  User,
  Users,
  Lock,
  Factory,
  Boxes,
  Radio,
  Sparkles,
  ArrowRight,
  Cpu,
} from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const [soDienThoai, setSoDienThoai] = useState('');
  const [matKhau, setMatKhau] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const lower = soDienThoai.trim().toLowerCase();
      if (lower === 'quanly' || lower === 'ql' || lower === 'admin' || lower === '0911234567') {
        login({
          maNV: 'NV001',
          hoTen: 'Nguyễn Văn Hùng',
          chucVu: 'Trưởng Trung Tâm Kho Vận & Chuỗi Cung Ứng',
          vaiTro: 'Quản lý kho',
          soDienThoai: '0911234567',
        });
      } else if (lower === 'nhanvien' || lower === 'nv' || lower === '0917654321') {
        login({
          maNV: 'NV006',
          hoTen: 'Đặng Mai Phương',
          chucVu: 'Kỹ Sư Kiểm Soát Kho Thông Minh & Lô Thiết Bị',
          vaiTro: 'Nhân viên kho',
          soDienThoai: '0917654321',
        });
      } else if (matKhau === '123456' || matKhau.length > 0) {
        if (lower.includes('ql') || lower.includes('quan ly')) {
          login({
            maNV: 'NV001',
            hoTen: 'Nguyễn Văn Hùng',
            vaiTro: 'Quản lý kho',
            soDienThoai: soDienThoai || '0911234567',
          });
        } else {
          login({
            maNV: 'NV006',
            hoTen: 'Đặng Mai Phương',
            vaiTro: 'Nhân viên kho',
            soDienThoai: soDienThoai || '0917654321',
          });
        }
      } else {
        setError('Vui lòng nhập tài khoản và mật khẩu công vụ VNPT (Mặc định: 123456).');
      }
    } catch {
      setError('Không thể kết nối máy chủ xác thực VNPT SSO.');
    }
    setLoading(false);
  };

  const loginAsActor = (actor) => {
    if (actor === 'quanly_kho') {
      login({
        maNV: 'NV001',
        hoTen: 'Nguyễn Văn Hùng',
        chucVu: 'Trưởng Trung Tâm Kho Vận & Chuỗi Cung Ứng',
        vaiTro: 'Quản lý kho',
        soDienThoai: '0911234567',
      });
    } else if (actor === 'nhanvien_kho') {
      login({
        maNV: 'NV006',
        hoTen: 'Đặng Mai Phương',
        chucVu: 'Kỹ Sư Kiểm Soát Kho Thông Minh',
        vaiTro: 'Nhân viên kho',
        soDienThoai: '0917654321',
      });
    } else if (actor === 'sanxuat') {
      login({
        maNV: 'NV004',
        hoTen: 'Phạm Hoàng Nam',
        chucVu: 'Giám Đốc Nhà Máy CNC Hòa Lạc',
        vaiTro: 'Quản lý sản xuất',
        soDienThoai: '0914567890',
      });
    } else if (actor === 'nhansu') {
      login({
        maNV: 'NV002',
        hoTen: 'Trần Thị Thu Thảo',
        chucVu: 'Trưởng Ban Tổ Chức Nhân Sự VNPT',
        vaiTro: 'Quản lý nhân sự',
        soDienThoai: '0912345678',
      });
    } else if (actor === 'admin') {
      login({
        maNV: 'NV005',
        hoTen: 'Trịnh Đình Đức (CEO)',
        chucVu: 'Tổng Giám Đốc Điều Hành VNPT Technology',
        vaiTro: 'Admin',
        soDienThoai: '0915678901',
      });
    }
  };

  return (
    <div className="min-h-screen vnpt-mesh-bg flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Ambient Cyber Glows */}
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-[#00AEEF]/25 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-[#0066CC]/35 blur-3xl pointer-events-none" />

      <div className="w-full max-w-5xl bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative z-10">
        {/* Left Visual Banner & Form (7 cols) */}
        <div className="lg:col-span-6 p-8 sm:p-10 flex flex-col justify-between bg-white">
          <div>
            <VNPTLogo className="h-11 mb-6" />

            <div className="mb-6">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0066CC] bg-[#EBF5FF] px-3 py-1 rounded-full mb-2.5">
                <Radio className="w-3.5 h-3.5 text-[#00AEEF]" />
                <span>VNPT Digital Enterprise Hub</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-[#041E42] font-display tracking-tight">
                Đăng Nhập Hệ Thống ERP
              </h1>
              <p className="text-slate-500 text-xs mt-1.5 leading-relaxed">
                Nền tảng quản trị hợp nhất 3 phân hệ cốt lõi: <strong>Kho Thông Minh</strong> &bull;{' '}
                <strong>Sản Xuất Thiết Bị Viễn Thông</strong> &bull; <strong>Nhân Sự & Tiền Lương</strong>.
              </p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-xl mb-4 text-xs font-semibold">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Tài khoản công vụ / Số điện thoại VinaPhone
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                    <User className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    value={soDienThoai}
                    onChange={(e) => setSoDienThoai(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#F8FAFD] border border-[#DCE6F2] rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066CC] focus:border-[#0066CC] transition"
                    placeholder="Nhập: quanly, nhanvien hoặc 0911234567"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Mật khẩu SSO</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                    <Lock className="h-4 w-4" />
                  </span>
                  <input
                    type="password"
                    value={matKhau}
                    onChange={(e) => setMatKhau(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#F8FAFD] border border-[#DCE6F2] rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066CC] focus:border-[#0066CC] transition"
                    placeholder="Mặc định: 123456"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-[#0052A5] via-[#0066CC] to-[#0095E8] hover:from-[#004085] hover:to-[#0077CC] text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-[#0066CC]/25 text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{loading ? 'Đang xác thực SSO...' : 'Đăng Nhập Cổng VNPT ERP'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span>© Tập đoàn Bưu chính Viễn thông Việt Nam</span>
            <span className="font-mono text-[#0066CC] font-semibold">v2.0 · Hòa Lạc Hub</span>
          </div>
        </div>

        {/* Right Showcase & 1-Click Role Switcher (6 cols) */}
        <div className="lg:col-span-6 bg-gradient-to-br from-[#041E42] via-[#062B61] to-[#0052A5] text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <img
            src="/images/vnpt-hero.jpg"
            alt="VNPT Digital Infrastructure"
            className="absolute inset-0 w-full h-full object-cover opacity-22 mix-blend-luminosity pointer-events-none"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#041E42] via-[#041E42]/75 to-transparent pointer-events-none" />

          <div className="relative z-10 space-y-4">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-cyan-300/30 px-3 py-1 rounded-full text-[11px] font-semibold text-cyan-200">
              <Sparkles className="w-3.5 h-3.5 text-[#00AEEF]" />
              <span>Đăng Nhập Nhanh Theo Phân Quyền 3 Phân Hệ</span>
            </div>

            <div className="rounded-2xl overflow-hidden border border-white/15 shadow-lg">
              <img
                src="/images/vnpt-hero.jpg"
                alt="Hệ sinh thái số VNPT"
                className="w-full h-36 object-cover"
              />
            </div>

            {/* Quick Actor Cards */}
            <div className="space-y-2.5 pt-1">
              <div
                onClick={() => loginAsActor('quanly_kho')}
                className="vnpt-glass hover:bg-white/15 p-3.5 rounded-2xl cursor-pointer transition-all group flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-[#00AEEF] text-white rounded-xl shadow-md group-hover:scale-105 transition">
                    <Boxes className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-white">TRƯỞNG TRUNG TÂM KHO VẬN</div>
                    <div className="text-[11px] text-cyan-200">Nguyễn Văn Hùng (NV001) &bull; Duyệt Nhập/Xuất & FEFO</div>
                  </div>
                </div>
                <span className="text-[10px] bg-cyan-400/20 text-cyan-200 border border-cyan-300/30 font-bold px-2.5 py-0.5 rounded-full">
                  WMS
                </span>
              </div>

              <div
                onClick={() => loginAsActor('nhanvien_kho')}
                className="vnpt-glass hover:bg-white/15 p-3.5 rounded-2xl cursor-pointer transition-all group flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-emerald-500 text-white rounded-xl shadow-md group-hover:scale-105 transition">
                    <Cpu className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-white">KỸ SƯ KHO LINH KIỆN & THIẾT BỊ</div>
                    <div className="text-[11px] text-cyan-200">Đặng Mai Phương (NV006) &bull; Lập phiếu & Kiểm lô</div>
                  </div>
                </div>
                <span className="text-[10px] bg-emerald-400/20 text-emerald-200 border border-emerald-300/30 font-bold px-2.5 py-0.5 rounded-full">
                  Staff
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => loginAsActor('sanxuat')}
                  className="vnpt-glass hover:bg-white/20 py-2.5 px-2 rounded-xl text-[11px] font-bold text-cyan-100 flex flex-col items-center gap-1 transition cursor-pointer"
                >
                  <Factory className="w-4 h-4 text-cyan-300" />
                  <span>Sản Xuất SMT</span>
                </button>
                <button
                  type="button"
                  onClick={() => loginAsActor('nhansu')}
                  className="vnpt-glass hover:bg-white/20 py-2.5 px-2 rounded-xl text-[11px] font-bold text-cyan-100 flex flex-col items-center gap-1 transition cursor-pointer"
                >
                  <Users className="w-4 h-4 text-cyan-300" />
                  <span>Nhân Sự HRM</span>
                </button>
                <button
                  type="button"
                  onClick={() => loginAsActor('admin')}
                  className="bg-white/15 hover:bg-white/25 border border-cyan-300/40 py-2.5 px-2 rounded-xl text-[11px] font-bold text-white flex flex-col items-center gap-1 transition cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 text-amber-300" />
                  <span>Ban Giám Đốc</span>
                </button>
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-5 pt-3 border-t border-white/15 text-[11px] text-cyan-200/80 flex items-center justify-between">
            <span>Tổ hợp Công nghệ Cao Hòa Lạc</span>
            <span className="font-mono">quanly_erp · 3 Phân hệ</span>
          </div>
        </div>
      </div>
    </div>
  );
}
