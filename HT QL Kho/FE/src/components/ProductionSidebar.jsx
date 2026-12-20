import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  GitMerge,
  Boxes,
  Cpu,
  ShieldCheck,
  RotateCcw,
  BarChart3,
  Factory,
  Sparkles,
  Package,
  Truck,
  PackageCheck,
} from 'lucide-react';

export default function ProductionSidebar() {
  const navItems = [
    {
      title: 'TỔNG QUAN NHÀ MÁY',
      items: [
        { name: 'Dashboard Nhà Máy SMT', path: '/production', icon: LayoutDashboard },
        { name: 'Danh Mục Thiết Bị VNPT', path: '/production/products', icon: Package, highlight: true },
      ],
    },
    {
      title: 'KẾ HOẠCH & ĐIỀU ĐỘ',
      items: [
        { name: 'Đề Nghị Bổ Sung Từ Kho', path: '/production/warehouse-replenishments', icon: PackageCheck, highlight: true },
        { name: 'Lệnh Sản Xuất (LSX)', path: '/production/orders', icon: ClipboardList },
      ],
    },
    {
      title: 'DÂY CHUYỀN ĐIỆN TỬ SMT',
      items: [
        { name: '6 Công Đoạn SMT & AOI', path: '/production/stages', icon: GitMerge },
        { name: 'Bo Mạch PCBA & Tiến Độ', path: '/production/semi-finished', icon: Cpu },
      ],
    },
    {
      title: 'LINH KIỆN & BÁN DẪN',
      items: [
        { name: 'Phiếu Yêu Cầu Linh Kiện', path: '/production/material-requests', icon: Boxes },
      ],
    },
    {
      title: 'KIỂM ĐỊNH QA/QC & BÀN GIAO',
      items: [
        { name: 'Đo Kiểm Quang/RF & QC', path: '/production/quality-control', icon: ShieldCheck },
        { name: 'Bàn Giao Thiết Bị Về Kho', path: '/production/handovers', icon: Truck },
        { name: 'Lệnh Rework / Sản Xuất Bù', path: '/production/compensations', icon: RotateCcw },
      ],
    },
    {
      title: 'HIỆU SUẤT OEE & BÁO CÁO',
      items: [
        { name: 'Báo Cáo Sản Lượng & OEE', path: '/production/reports', icon: BarChart3 },
      ],
    },
  ];

  return (
    <aside className="w-64 bg-white border-r border-[#DCE6F2] min-h-[calc(100vh-64px)] flex flex-col justify-between p-3.5 shrink-0">
      <div className="space-y-4">
        {/* Module Header Badge */}
        <div className="p-3 bg-gradient-to-r from-[#041E42] via-[#0052A5] to-[#00AEEF] text-white rounded-2xl shadow-sm flex items-center gap-2.5">
          <div className="p-2 bg-white/15 rounded-xl backdrop-blur-xs">
            <Factory className="w-5 h-5 text-cyan-200" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-extrabold tracking-widest text-cyan-100">VNPT MES</div>
            <div className="text-xs font-bold text-white">Nhà Máy CNC Hòa Lạc</div>
          </div>
        </div>

        {navItems.map((group, groupIdx) => (
          <div key={groupIdx} className="space-y-1">
            <h3 className="px-3 text-[10px] font-extrabold tracking-wider text-slate-400 uppercase">
              {group.title}
            </h3>
            <div className="space-y-0.5 mt-1">
              {group.items.map((item, itemIdx) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={itemIdx}
                    to={item.path}
                    end={item.path === '/production'}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                        isActive
                          ? 'bg-gradient-to-r from-[#0052A5] to-[#0077E6] text-white shadow-md shadow-[#0066CC]/20 translate-x-0.5'
                          : 'text-slate-600 hover:bg-[#EBF5FF] hover:text-[#0052A5]'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.name}</span>
                    {item.highlight && (
                      <span className="ml-auto text-[9px] bg-[#00AEEF] text-white font-extrabold px-1.5 py-0.5 rounded-full uppercase shadow-2xs">
                        SMT
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* VNPT Technology Cleanroom Standard Card */}
      <div className="p-3.5 bg-gradient-to-br from-[#EBF5FF] to-sky-50 border border-[#0066CC]/20 rounded-2xl text-[#041E42] text-xs shadow-2xs space-y-1 mt-4">
        <div className="font-bold flex items-center gap-1.5 text-[#0052A5]">
          <Sparkles className="w-4 h-4 text-[#00AEEF]" />
          <span>Chuẩn Phòng Sạch SMT</span>
        </div>
        <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
          Dây chuyền gắn chip tự động, kiểm tra quang học AOI & chứng nhận QCVN/BTTTT.
        </p>
      </div>
    </aside>
  );
}
