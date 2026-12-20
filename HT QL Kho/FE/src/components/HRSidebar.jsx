import React from 'react';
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
  FolderKanban,
  WalletCards,
} from 'lucide-react';
import CollapsibleNavGroup from './CollapsibleNavGroup';

export default function HRSidebar() {
  const navGroups = [
    {
      title: 'Tổng Quan',
      items: [
        { name: 'Dashboard Nhân Sự VNPT', path: '/hr', icon: LayoutDashboard, exact: true },
      ],
    },
    {
      title: 'Tổ Chức & Hồ Sơ CBNV',
      icon: FolderKanban,
      defaultOpen: true,
      items: [
        { name: 'Hồ Sơ Cán Bộ Nhân Viên', path: '/hr/employees', icon: Users },
        { name: 'Đơn Vị & Chức Vụ', path: '/hr/departments', icon: Building2 },
        { name: 'Hợp Đồng Lao Động', path: '/hr/contracts', icon: FileText },
      ],
    },
    {
      title: 'Chấm Công & Đãi Ngộ',
      icon: WalletCards,
      defaultOpen: true,
      items: [
        { name: 'Bảng Chấm Công & Ca Trực', path: '/hr/timesheets', icon: CalendarCheck },
        { name: 'Tính Lương & Phụ Cấp', path: '/hr/payroll', icon: Calculator },
      ],
    },
    {
      title: 'Báo Cáo',
      items: [
        { name: 'Báo Cáo Cơ Cấu & Quỹ Lương', path: '/hr/reports', icon: BarChart3 },
      ],
    },
    {
      title: 'Quản Trị',
      items: [
        { name: 'Tài Khoản & Phân Quyền', path: '/hr/accounts', icon: ShieldCheck },
      ],
    },
  ];

  return (
    <aside className="w-72 bg-white border-r border-[#DCE6F2] min-h-[calc(100vh-64px)] flex flex-col justify-between p-4 shrink-0">
      <div className="space-y-5">
        {/* Module Header Badge */}
        <div className="p-3.5 bg-gradient-to-r from-[#041E42] via-[#0052A5] to-[#0077E6] text-white rounded-2xl shadow-md shadow-[#0066CC]/15 flex items-center gap-3">
          <div className="p-2.5 bg-white/15 rounded-xl backdrop-blur-xs">
            <Users className="w-5 h-5 text-cyan-300" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-extrabold tracking-widest text-cyan-200">VNPT HRM</div>
            <div className="text-sm font-bold text-white leading-tight">Nhân Lực & Tiền Lương</div>
          </div>
        </div>

        {/* Navigation Groups */}
        <nav className="space-y-2">
          {navGroups.map((group, idx) => (
            <CollapsibleNavGroup key={idx} group={group} defaultOpen={group.defaultOpen} />
          ))}
        </nav>
      </div>

      {/* VNPT HR Card */}
      <div className="p-4 bg-gradient-to-br from-[#EBF5FF] to-cyan-50/70 border border-[#0066CC]/20 rounded-2xl text-[#041E42] text-xs shadow-2xs space-y-1.5 mt-6">
        <div className="font-bold flex items-center gap-2 text-[#0052A5]">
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
