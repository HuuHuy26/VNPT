import React from 'react';
import { NavLink } from 'react-router-dom';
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
} from 'lucide-react';

export default function Sidebar() {
  const navItems = [
    {
      title: 'TỔNG QUAN KHO',
      items: [
        { name: 'Dashboard Kho Thông Minh', path: '/warehouse', icon: LayoutDashboard },
      ],
    },
    {
      title: 'DANH MỤC HẠ TẦNG',
      items: [
        { name: 'Linh Kiện & Bán Dẫn', path: '/warehouse/master-data/materials', icon: Boxes },
        { name: 'Thiết Bị Viễn Thông VNPT', path: '/warehouse/master-data/products', icon: Cpu },
        { name: 'Đối Tác Cung Ứng', path: '/warehouse/master-data/suppliers', icon: Building2 },
        { name: 'Hệ Thống Kho & Vị Trí', path: '/warehouse/master-data/warehouses', icon: Building },
      ],
    },
    {
      title: 'NGHIỆP VỤ NHẬP KHO',
      items: [
        { name: 'Nhập Linh Kiện từ NCC', path: '/warehouse/inbound/materials', icon: ArrowDownLeft },
        { name: 'Nhập Thiết Bị từ Nhà Máy', path: '/warehouse/inbound/products', icon: Layers },
      ],
    },
    {
      title: 'NGHIỆP VỤ XUẤT KHO',
      items: [
        { name: 'Cấp Linh Kiện cho SMT', path: '/warehouse/outbound/materials', icon: ArrowUpRight },
        { name: 'Điều Phối Thiết Bị VNPT', path: '/warehouse/outbound/products', icon: Truck, highlight: true },
      ],
    },
    {
      title: 'TỒN KHO & KIỂM ĐỊNH LÔ',
      items: [
        { name: 'Tra Cứu Lô & Chu Kỳ FEFO', path: '/warehouse/inventory/lots', icon: Clock },
        { name: 'Cảnh Báo Tồn Kho & Lô', path: '/warehouse/inventory/alerts', icon: AlertTriangle },
        { name: 'Đề Nghị Nhà Máy Bổ Sung', path: '/warehouse/inventory/replenishments', icon: Send },
      ],
    },
    {
      title: 'BÁO CÁO CHUỖI CUNG ỨNG',
      items: [
        { name: 'Tổng Hợp Nhập - Xuất - Tồn', path: '/warehouse/reports/summary', icon: FileText },
      ],
    },
  ];

  return (
    <aside className="w-64 bg-white border-r border-[#DCE6F2] min-h-[calc(100vh-64px)] flex flex-col justify-between p-3.5 shrink-0">
      <div className="space-y-4">
        {/* Module Header Badge */}
        <div className="p-3 bg-gradient-to-r from-[#041E42] via-[#0052A5] to-[#0077E6] text-white rounded-2xl shadow-sm flex items-center gap-2.5">
          <div className="p-2 bg-white/15 rounded-xl backdrop-blur-xs">
            <Boxes className="w-5 h-5 text-cyan-300" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-extrabold tracking-widest text-cyan-200">VNPT WMS</div>
            <div className="text-xs font-bold text-white">Quản Lý Kho Thông Minh</div>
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
                    end={item.path === '/warehouse'}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-3 py-2.2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                        isActive
                          ? 'bg-gradient-to-r from-[#0052A5] to-[#0077E6] text-white shadow-md shadow-[#0066CC]/20 translate-x-0.5'
                          : 'text-slate-600 hover:bg-[#EBF5FF] hover:text-[#0052A5]'
                      }`
                    }
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${item.highlight ? 'text-cyan-500' : ''}`} />
                    <span className="truncate">{item.name}</span>
                    {item.highlight && (
                      <span className="ml-auto text-[9px] bg-[#00AEEF] text-white font-extrabold px-2 py-0.5 rounded-full uppercase shadow-2xs">
                        FEFO
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* VNPT Smart Logistics Card */}
      <div className="p-3.5 bg-gradient-to-br from-[#EBF5FF] to-cyan-50/70 border border-[#0066CC]/20 rounded-2xl text-[#041E42] text-xs shadow-2xs space-y-1 mt-4">
        <div className="font-bold flex items-center gap-1.5 text-[#0052A5]">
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
