import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ProductionAPI } from '../../services/api';
import {
  Factory,
  ClipboardList,
  CheckCircle2,
  TrendingUp,
  ShieldCheck,
  ArrowRight,
  Plus,
  Boxes,
  Sparkles,
  Activity,
  Cpu,
  Radio,
} from 'lucide-react';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';

export default function ProductionDashboard() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [volumeData, setVolumeData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [sumRes, volRes] = await Promise.all([
        ProductionAPI.getDashboardSummary(),
        ProductionAPI.getVolumeReport(),
      ]);
      setSummary(sumRes.data.data);
      setVolumeData(volRes.data.data);
    } catch (err) {
      console.error('Error fetching production dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const stagesPipeline = [
    { step: 1, name: 'Kiểm Tra IQC', desc: 'Đo kiểm Chipset & PCB đầu vào', icon: Boxes, color: 'bg-[#0052A5]' },
    { step: 2, name: 'Gắn Chip SMT', desc: 'Robot gắp dán linh kiện tốc độ cao', icon: Cpu, color: 'bg-[#0066CC]' },
    { step: 3, name: 'Reflow & AOI', desc: 'Hàn đối lưu & soi quang học 3D', icon: Sparkles, color: 'bg-[#0088E8]' },
    { step: 4, name: 'Firmware & RF', desc: 'Nạp VNPT OS & cân chỉnh quang/5G', icon: Radio, color: 'bg-[#00AEEF]' },
    { step: 5, name: 'Lắp Vỏ & Burn-in', desc: 'Lắp vỏ ABS & chạy tải nhiệt 24h', icon: Activity, color: 'bg-indigo-600' },
    { step: 6, name: 'Đóng Gói & QC', desc: 'Quét QR MAC/Serial & Nghiệm thu', icon: ShieldCheck, color: 'bg-emerald-600' },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner Header with VNPT SMT Factory Image */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#041E42] via-[#0052A5] to-[#0077E6] text-white p-7 rounded-3xl shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <img
          src="/images/vnpt-factory.jpg"
          alt="Dây chuyền sản xuất thiết bị viễn thông VNPT Hòa Lạc"
          className="absolute inset-0 w-full h-full object-cover opacity-22 mix-blend-luminosity pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#041E42]/95 via-[#0052A5]/85 to-transparent pointer-events-none" />

        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-2 bg-[#00AEEF]/20 border border-cyan-300/35 backdrop-blur px-3.5 py-1 rounded-full text-[11px] font-bold text-cyan-200">
            <Radio className="w-3.5 h-3.5 text-[#00AEEF]" />
            <span>NHÀ MÁY SẢN XUẤT THIẾT BỊ VIỄN THÔNG VNPT · KCN HÒA LẠC</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight font-display">
            Trung Tâm Điều Hành Sản Xuất Điện Tử (MES)
          </h1>
          <p className="text-xs sm:text-sm text-cyan-100/90 max-w-2xl leading-relaxed">
            Giám sát thời gian thực dây chuyền gắn linh kiện bề mặt SMT, kiểm tra quang học AOI, hiệu chuẩn sóng RF/GPON và chỉ số OEE toàn nhà máy.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 relative z-10 shrink-0">
          <button
            onClick={() => navigate('/production/orders')}
            className="bg-[#00AEEF] hover:bg-[#0096D1] text-white text-xs font-extrabold px-4.5 py-3 rounded-xl shadow-lg shadow-[#00AEEF]/30 transition flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Lệnh Sản Xuất Mới</span>
          </button>
          <button
            onClick={() => navigate('/production/quality-control')}
            className="bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-bold px-4.5 py-3 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 text-cyan-200" />
            <span>Đo Kiểm QA/QC</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#DCE6F2] shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase text-slate-400 tracking-wider">LỆNH ĐANG CHẠY</span>
            <div className="p-2.5 rounded-xl bg-[#EBF5FF] text-[#0052A5]">
              <ClipboardList className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black text-[#041E42] font-display">
              {loading ? '...' : `${summary?.inProgressOrders || 0} / ${summary?.totalOrders || 0}`}
            </div>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5">
              {summary?.pendingOrders || 0} lệnh đang chờ phê duyệt
            </p>
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-emerald-600 font-bold">{summary?.completedOrders || 0} lô hoàn tất</span>
            <span
              onClick={() => navigate('/production/orders')}
              className="text-[#0066CC] font-bold hover:underline cursor-pointer"
            >
              Chi tiết →
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#DCE6F2] shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase text-slate-400 tracking-wider">SẢN LƯỢNG THIẾT BỊ</span>
            <div className="p-2.5 rounded-xl bg-cyan-50 text-[#00AEEF]">
              <Factory className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black text-[#041E42] font-display">
              {loading ? '...' : Number(summary?.totalPlannedUnits || 0).toLocaleString('vi-VN')}
            </div>
            <p className="text-[11px] text-[#0066CC] font-semibold mt-0.5">
              Đơn vị: Thiết bị ONT / Mesh / SmartBox
            </p>
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-slate-500">
              Đã đo kiểm QC: <b>{Number(summary?.totalInspected || 0).toLocaleString('vi-VN')}</b>
            </span>
            <span
              onClick={() => navigate('/production/reports')}
              className="text-[#0066CC] font-bold hover:underline cursor-pointer"
            >
              Báo cáo →
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#DCE6F2] shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase text-slate-400 tracking-wider">TỶ LỆ ĐẠT CHUẨN QCVN</span>
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black text-emerald-600 font-display">
              {loading ? '...' : `${summary?.qualityRate || 99.7}%`}
            </div>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5">
              {summary?.totalDefective || 0} thiết bị cần hiệu chuẩn lại (Rework)
            </p>
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-amber-600 font-semibold">{summary?.compensationOrdersCount || 0} lệnh Rework</span>
            <span
              onClick={() => navigate('/production/quality-control')}
              className="text-emerald-600 font-bold hover:underline cursor-pointer"
            >
              QA/QC →
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#DCE6F2] shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase text-slate-400 tracking-wider">HIỆU SUẤT DÂY CHUYỀN (OEE)</span>
            <div className="p-2.5 rounded-xl bg-[#EBF5FF] text-[#0066CC]">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black text-[#041E42] font-display">
              {loading ? '...' : `${summary?.oeeRate || 87.8}%`}
            </div>
            <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">↑ Tối ưu hóa tự động SMT Line 1-3</p>
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-slate-500">6 Trạm tự động hóa</span>
            <span
              onClick={() => navigate('/production/stages')}
              className="text-[#0066CC] font-bold hover:underline cursor-pointer"
            >
              Công đoạn →
            </span>
          </div>
        </div>
      </div>

      {/* 6 Stages VNPT SMT Pipeline Monitor */}
      <div className="bg-white p-6 rounded-3xl border border-[#DCE6F2] shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-[#0052A5] flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#00AEEF]" />
              <span>Quy Trình 6 Công Đoạn Sản Xuất Thiết Bị Viễn Thông VNPT Technology</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Dây chuyền khép kín từ kiểm định vi mạch bán dẫn đầu vào tới đóng gói đồng bộ mã MAC/Serial xuất kho
            </p>
          </div>
          <button
            onClick={() => navigate('/production/stages')}
            className="text-xs font-bold text-[#0066CC] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>Quản Lý Công Đoạn</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {stagesPipeline.map((stg) => {
            const Icon = stg.icon;
            return (
              <div
                key={stg.step}
                onClick={() => navigate('/production/stages')}
                className="p-4 rounded-2xl bg-[#F8FBFF] border border-[#DCE6F2] hover:bg-[#EBF5FF] hover:border-[#0066CC] transition cursor-pointer space-y-2.5 text-center group"
              >
                <div className="flex justify-center">
                  <div
                    className={`w-10 h-10 rounded-2xl text-white ${stg.color} flex items-center justify-center shadow-sm group-hover:scale-110 transition`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <span className="text-[10px] font-black text-[#0066CC] uppercase">Trạm {stg.step}</span>
                  <h4 className="text-xs font-bold text-[#041E42] group-hover:text-[#0052A5]">{stg.name}</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5 leading-tight">{stg.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Production Volume & Status */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white p-6 rounded-3xl border border-[#DCE6F2] shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-[#0052A5]">
                Biểu Đồ Sản Lượng Thiết Bị Xuất Xưởng Theo Kỳ
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                So sánh sản lượng kế hoạch và thiết bị đạt chuẩn QC (Đơn vị: Thiết bị)
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#0066CC]" />
                <span className="text-slate-600">Kế hoạch</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#00AEEF]" />
                <span className="text-slate-600">Thực tế đạt</span>
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={volumeData?.monthlyTrends || []}>
                <defs>
                  <linearGradient id="vnptPlanGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0052A5" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#0052A5" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="vnptActualGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00AEEF" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#00AEEF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EBF2FA" />
                <XAxis dataKey="thang" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderRadius: '16px',
                    border: '1px solid #DCE6F2',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="keHoach"
                  name="Kế hoạch"
                  stroke="#0052A5"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#vnptPlanGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="thucTe"
                  name="Thực tế đạt"
                  stroke="#00AEEF"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#vnptActualGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-[#DCE6F2] shadow-2xs flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-sm font-extrabold text-[#0052A5] mb-3">Điều Phối Linh Kiện & Bo Mạch PCBA</h3>
            <div className="space-y-3 text-xs">
              <div className="p-3.5 bg-[#EBF5FF] rounded-2xl border border-[#0066CC]/20 flex items-center justify-between">
                <div>
                  <div className="font-bold text-[#041E42]">Phiếu Yêu Cầu Linh Kiện</div>
                  <div className="text-[11px] text-[#0066CC]">
                    {summary?.materialRequests?.pending || 0} phiếu chờ Kho Cleanroom cấp
                  </div>
                </div>
                <button
                  onClick={() => navigate('/production/material-requests')}
                  className="bg-[#0066CC] hover:bg-[#0052A5] text-white font-bold px-3 py-1.5 rounded-lg text-[11px] cursor-pointer"
                >
                  Xử lý
                </button>
              </div>

              <div className="p-3.5 bg-cyan-50/70 rounded-2xl border border-cyan-200 flex items-center justify-between">
                <div>
                  <div className="font-bold text-[#041E42]">Bo Mạch Bán Thành Phẩm</div>
                  <div className="text-[11px] text-cyan-800">Luân chuyển giữa SMT & Buồng RF</div>
                </div>
                <button
                  onClick={() => navigate('/production/semi-finished')}
                  className="bg-[#00AEEF] hover:bg-[#0095CE] text-white font-bold px-3 py-1.5 rounded-lg text-[11px] cursor-pointer"
                >
                  Kiểm tra
                </button>
              </div>

              <div className="p-3.5 bg-amber-50/70 rounded-2xl border border-amber-200 flex items-center justify-between">
                <div>
                  <div className="font-bold text-amber-950">Lệnh Rework / Làm Bù</div>
                  <div className="text-[11px] text-amber-700">
                    {summary?.compensationOrdersCount || 0} lô cần hiệu chuẩn lại quang/RF
                  </div>
                </div>
                <button
                  onClick={() => navigate('/production/compensations')}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-3 py-1.5 rounded-lg text-[11px] cursor-pointer"
                >
                  Xem
                </button>
              </div>
            </div>
          </div>

          <div className="p-4 bg-gradient-to-br from-[#041E42] to-[#0052A5] text-white rounded-2xl text-xs space-y-1.5 shadow-sm">
            <div className="font-bold flex items-center gap-1.5 text-cyan-300">
              <Sparkles className="w-4 h-4 text-[#00AEEF]" />
              <span>Nhà Máy Thông Minh VNPT 4.0</span>
            </div>
            <p className="text-[11px] text-cyan-100/90 leading-relaxed font-medium">
              Tự động hóa 92% khâu gắn chip SMD & đo kiểm sóng vô tuyến, sẵn sàng cung ứng hạ tầng 5G toàn quốc.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
