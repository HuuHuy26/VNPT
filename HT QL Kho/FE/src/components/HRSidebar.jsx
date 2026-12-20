import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Building2,
  FileText,
  CalendarCheck,
  Calculator,
  BarChart3,
  ShieldCheck,
  Award,
} from 'lucide-react';

export default function HRSidebar() {
  const navItems = [
    {
      title: 'TỔNG QUAN NHÂN LỰC',
      items: [
        { name: 'Dashboard Nhân Sự VNPT', path: '/hr', icon: LayoutDashboard, exact: true },
      ],
    },
    {
      title: 'TỔ CHỨC & HỒ SƠ CBNV',
      items: [
        { name: 'Hồ Sơ Cán Bộ Nhân Viên', path: '/hr/employees', icon: Users },
        { name: 'Đơn Vị & Chức Vụ', path: '/hr/departments', icon: Building2 },
        { name: 'Hợp Đồng Lao Động', path: '/hr/contracts', icon: FileText },
      ],
    },
    {
      title: 'CHẤM CÔNG & ĐÃI NGỘ',
      items: [
        { name: 'Bảng Chấm Công & Ca Trực', path: '/hr/timesheets', icon: CalendarCheck },
        { name: 'Tính Lương & Phụ Cấp', path: '/hr/payroll', icon: Calculator },
      ],
    },
    {
      title: 'PHÂN TÍCH QUỸ LƯƠNG',
      items: [
        { name: 'Báo Cáo Cơ Cấu & Quỹ Lương', path: '/hr/reports', icon: BarChart3 },
      ],
    },
    {
      title: 'QUẢN TRỊ TRUY CẬP',
      items: [
        { name: 'Tài Khoản & Phân Quyền', path: '/hr/accounts', icon: ShieldCheck },
      ],
    },
  ];

  return (
    <aside className="w-64 bg-white border-r border-[#DCE6F2] min-h-[calc(100vh-64px)] flex flex-col justify-between p-3.5 shrink-0">
      <div className="space-y-4">
        {/* Module Header Badge */}
        <div className="p-3 bg-gradient-to-r from-[#041E42] via-[#0052A5] to-[#0077E6] text-white rounded-2xl shadow-sm flex items-center gap-2.5">
          <div className="p-2 bg-white/15 rounded-xl backdrop-blur-xs">
            <Users className="w-5 h-5 text-cyan-300" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-extrabold tracking-widest text-cyan-200">VNPT HRM</div>
            <div className="text-xs font-bold text-white">Nhân Lực & Tiền Lương</div>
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
                    end={item.exact}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-3 py-2.2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                        isActive
                          ? 'bg-gradient-to-r from-[#0052A5] to-[#0077E6] text-white shadow-md shadow-[#0066CC]/20 translate-x-0.5'
                          : 'text-slate-600 hover:bg-[#EBF5FF] hover:text-[#0052A5]'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.name}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* VNPT HR Card */}
      <div className="p-3.5 bg-gradient-to-br from-[#EBF5FF] to-cyan-50/70 border border-[#0066CC]/20 rounded-2xl text-[#041E42] text-xs shadow-2xs space-y-1 mt-4">
        <div className="font-bold flex items-center gap-1.5 text-[#0052A5]">
          <Award className="w-4 h-4 text-[#00AEEF]" />
          <span>Nguồn Nhân Lực Số VNPT</span>
        </div>
        <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
          Đội ngũ kỹ sư công nghệ cao tiên phong kiến tạo hạ tầng số quốc gia.
        </p>
      </div>
    </aside>
  );
}
