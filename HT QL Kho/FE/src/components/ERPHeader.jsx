import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Boxes, Factory, Users, LayoutGrid, UserCircle, LogOut } from 'lucide-react';
import VNPTLogo from './VNPTLogo';
import { useAuth } from '../context/AuthContext';

export default function ERPHeader({ module = 'portal' }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const modules = [
    { id: 'portal', label: 'Cổng Portal', path: '/', icon: LayoutGrid, exact: true },
    { id: 'warehouse', label: 'Kho Thông Minh', path: '/warehouse', icon: Boxes },
    { id: 'production', label: 'Sản Xuất SMT', path: '/production', icon: Factory },
    { id: 'hr', label: 'Nhân Sự & Lương', path: '/hr', icon: Users },
  ];

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-[#DCE6F2] sticky top-0 z-50 shadow-2xs">
      <div className="flex items-center justify-between px-5 sm:px-6 h-16">
        {/* Left: VNPT Brand & Quick Subsystem Switcher */}
        <div className="flex items-center gap-5">
          <div onClick={() => navigate('/')} className="cursor-pointer">
            <VNPTLogo className="h-9" showSubtitle={false} />
          </div>

          <div className="hidden md:block h-6 w-px bg-slate-200"></div>

          <nav className="hidden md:flex items-center gap-1.5 bg-[#F3F7FC] p-1 rounded-xl border border-[#DCE6F2]">
            {modules.map((m) => {
              const Icon = m.icon;
              const active = module === m.id;
              return (
                <NavLink
                  key={m.id}
                  to={m.path}
                  end={m.exact}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    active
                      ? 'bg-gradient-to-r from-[#0052A5] to-[#0077E6] text-white shadow-xs'
                      : 'text-slate-600 hover:text-[#0052A5] hover:bg-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{m.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Right: User Menu */}
        {user && (
          <div className="flex items-center gap-3.5">
            <div className="flex flex-col text-right">
              <span className="text-xs sm:text-sm font-bold text-slate-800 leading-tight">{user.hoTen}</span>
              <span className="text-[10px] font-bold text-[#0066CC] bg-[#EBF5FF] px-2 py-0.5 rounded-full inline-block mt-0.5 border border-[#0066CC]/20">
                {user.vaiTro}
              </span>
            </div>
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#0052A5] to-[#00AEEF] flex items-center justify-center text-white shadow-xs">
              <UserCircle className="w-5 h-5" />
            </div>
            <div className="h-6 w-px bg-slate-200"></div>
            <button
              onClick={handleLogout}
              className="text-slate-500 hover:text-red-600 transition p-2 rounded-xl hover:bg-red-50 cursor-pointer"
              title="Đăng xuất khỏi hệ thống VNPT ERP"
            >
              <LogOut className="w-4.5 h-4.5" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
