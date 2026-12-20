import React from 'react';
import {
  LayoutDashboard,
  Cpu,
  Boxes,
  Truck,
  ArrowDownLeft,
  ArrowUpRight,
  Clock,
  FileText,
  Building2,
  Building,
  Layers,
  AlertTriangle,
  Radio,
  Send,
  Database,
  Warehouse,
} from 'lucide-react';
import CollapsibleNavGroup from './CollapsibleNavGroup';

export default function Sidebar() {
  const navGroups = [
    {
      title: 'Tổng Quan',
      items: [
        { name: 'Dashboard Kho Thông Minh', path: '/warehouse', icon: LayoutDashboard, exact: true },
      ],
    },
    {
      title: 'Danh Mục Hạ Tầng',
      icon: Database,
      defaultOpen: false,
      items: [
        { name: 'Linh Kiện & Bán Dẫn', path: '/warehouse/master-data/materials', icon: Boxes },
        { name: 'Thiết Bị Viễn Thông VNPT', path: '/warehouse/master-data/products', icon: Cpu },
        { name: 'Đối Tác Cung Ứng', path: '/warehouse/master-data/suppliers', icon: Building2 },
        { name: 'Hệ Thống Kho & Vị Trí', path: '/warehouse/master-data/warehouses', icon: Building },
      ],
    },
    {
      title: 'Nhập Kho',
      icon: ArrowDownLeft,
      defaultOpen: false,
      items: [
        { name: 'Nhập Linh Kiện từ NCC', path: '/warehouse/inbound/materials', icon: ArrowDownLeft },
        { name: 'Nhập Thiết Bị từ Nhà Máy', path: '/warehouse/inbound/products', icon: Layers },
      ],
    },
    {
      title: 'Xuất Kho & Điều Phối',
      icon: ArrowUpRight,
      defaultOpen: true,
      items: [
        { name: 'Cấp Linh Kiện cho SMT', path: '/warehouse/outbound/materials', icon: ArrowUpRight },
        { name: 'Điều Phối Thiết Bị VNPT', path: '/warehouse/outbound/products', icon: Truck, highlight: true, badge: 'FEFO' },
      ],
    },
    {
      title: 'Tồn Kho & Kiểm Định Lô',
      icon: Warehouse,
      defaultOpen: false,
      items: [
        { name: 'Tra Cứu Lô & Chu Kỳ FEFO', path: '/warehouse/inventory/lots', icon: Clock },
        { name: 'Cảnh Báo Tồn Kho & Lô', path: '/warehouse/inventory/alerts', icon: AlertTriangle },
        { name: 'Đề Nghị Nhà Máy Bổ Sung', path: '/warehouse/inventory/replenishments', icon: Send },
      ],
    },
    {
      title: 'Báo Cáo',
      items: [
        { name: 'Tổng Hợp Nhập - Xuất - Tồn', path: '/warehouse/reports/summary', icon: FileText },
      ],
    },
  ];

  return (
    <aside className="w-72 bg-white border-r border-[#DCE6F2] min-h-[calc(100vh-64px)] flex flex-col justify-between p-4 shrink-0">
      <div className="space-y-5">
        {/* Module Header Badge */}
        <div className="p-3.5 bg-gradient-to-r from-[#041E42] via-[#0052A5] to-[#0077E6] text-white rounded-2xl shadow-md shadow-[#0066CC]/15 flex items-center gap-3">
          <div className="p-2.5 bg-white/15 rounded-xl backdrop-blur-xs">
            <Boxes className="w-5 h-5 text-cyan-300" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-extrabold tracking-widest text-cyan-200">VNPT WMS</div>
            <div className="text-sm font-bold text-white leading-tight">Quản Lý Kho Thông Minh</div>
          </div>
        </div>

        {/* Navigation Groups */}
        <nav className="space-y-2">
          {navGroups.map((group, idx) => (
            <CollapsibleNavGroup key={idx} group={group} defaultOpen={group.defaultOpen} />
          ))}
        </nav>
      </div>

      {/* VNPT Smart Logistics Card */}
      <div className="p-4 bg-gradient-to-br from-[#EBF5FF] to-cyan-50/70 border border-[#0066CC]/20 rounded-2xl text-[#041E42] text-xs shadow-2xs space-y-1.5 mt-6">
        <div className="font-bold flex items-center gap-2 text-[#0052A5]">
          <Radio className="w-4 h-4 text-[#00AEEF]" />
          <span>VNPT Smart Logistics</span>
        </div>
        <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
          Đồng bộ định danh QR/MAC & điều phối thiết bị hạ tầng số 63 tỉnh thành.
        </p>
      </div>
    </aside>
  );
}
