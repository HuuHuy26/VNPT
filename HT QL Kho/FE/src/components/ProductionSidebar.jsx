import React from 'react';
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
import CollapsibleNavGroup from './CollapsibleNavGroup';

export default function ProductionSidebar() {
  const navGroups = [
    {
      title: 'Tổng Quan Nhà Máy',
      icon: Factory,
      defaultOpen: false,
      items: [
        { name: 'Dashboard Nhà Máy SMT', path: '/production', icon: LayoutDashboard, exact: true },
        { name: 'Danh Mục Thiết Bị VNPT', path: '/production/products', icon: Package, highlight: true, badge: 'SMT' },
      ],
    },
    {
      title: 'Kế Hoạch & Điều Độ',
      icon: ClipboardList,
      defaultOpen: true,
      items: [
        { name: 'Đề Nghị Bổ Sung Từ Kho', path: '/production/warehouse-replenishments', icon: PackageCheck, highlight: true, badge: 'SMT' },
        { name: 'Lệnh Sản Xuất (LSX)', path: '/production/orders', icon: ClipboardList },
      ],
    },
    {
      title: 'Dây Chuyền Điện Tử SMT',
      icon: GitMerge,
      defaultOpen: true,
      items: [
        { name: '6 Công Đoạn SMT & AOI', path: '/production/stages', icon: GitMerge },
        { name: 'Bo Mạch PCBA & Tiến Độ', path: '/production/semi-finished', icon: Cpu },
      ],
    },
    {
      title: 'Linh Kiện',
      items: [
        { name: 'Phiếu Yêu Cầu Linh Kiện', path: '/production/material-requests', icon: Boxes },
      ],
    },
    {
      title: 'QA/QC & Bàn Giao',
      icon: ShieldCheck,
      defaultOpen: false,
      items: [
        { name: 'Đo Kiểm Quang/RF & QC', path: '/production/quality-control', icon: ShieldCheck },
        { name: 'Bàn Giao Thiết Bị Về Kho', path: '/production/handovers', icon: Truck },
        { name: 'Lệnh Rework / Sản Xuất Bù', path: '/production/compensations', icon: RotateCcw },
      ],
    },
    {
      title: 'Hiệu Suất OEE',
      items: [
        { name: 'Báo Cáo Sản Lượng & OEE', path: '/production/reports', icon: BarChart3 },
      ],
    },
  ];

  return (
    <aside className="w-72 bg-white border-r border-[#DCE6F2] min-h-[calc(100vh-64px)] flex flex-col justify-between p-4 shrink-0">
      <div className="space-y-5">
        {/* Module Header Badge */}
        <div className="p-3.5 bg-gradient-to-r from-[#041E42] via-[#0052A5] to-[#00AEEF] text-white rounded-2xl shadow-md shadow-[#0066CC]/15 flex items-center gap-3">
          <div className="p-2.5 bg-white/15 rounded-xl backdrop-blur-xs">
            <Factory className="w-5 h-5 text-cyan-200" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-extrabold tracking-widest text-cyan-100">VNPT MES</div>
            <div className="text-sm font-bold text-white leading-tight">Nhà Máy CNC Hòa Lạc</div>
          </div>
        </div>

        {/* Navigation Groups */}
        <nav className="space-y-2">
          {navGroups.map((group, idx) => (
            <CollapsibleNavGroup key={idx} group={group} defaultOpen={group.defaultOpen} />
          ))}
        </nav>
      </div>

      {/* VNPT Technology Cleanroom Standard Card */}
      <div className="p-4 bg-gradient-to-br from-[#EBF5FF] to-sky-50 border border-[#0066CC]/20 rounded-2xl text-[#041E42] text-xs shadow-2xs space-y-1.5 mt-6">
        <div className="font-bold flex items-center gap-2 text-[#0052A5]">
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
