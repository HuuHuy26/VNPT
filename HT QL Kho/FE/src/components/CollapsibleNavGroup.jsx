import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';

export default function CollapsibleNavGroup({ group, defaultOpen = false }) {
  const { pathname } = useLocation();
  const isCollapsible = group.items.length > 1;
  const GroupIcon = group.icon;

  const hasActiveChild = group.items.some((item) =>
    item.exact ? pathname === item.path : pathname === item.path || pathname.startsWith(`${item.path}/`)
  );

  const [isOpen, setIsOpen] = useState(defaultOpen || hasActiveChild);

  useEffect(() => {
    if (hasActiveChild) setIsOpen(true);
  }, [hasActiveChild]);

  // Single-item groups render as a clean direct link (no unnecessary accordion click)
  if (!isCollapsible) {
    const item = group.items[0];
    const Icon = item.icon;
    return (
      <NavLink
        to={item.path}
        end={item.exact}
        className={({ isActive }) =>
          `group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-200 ${
            isActive
              ? 'bg-gradient-to-r from-[#0052A5] to-[#0077E6] text-white shadow-md shadow-[#0066CC]/25'
              : 'text-slate-700 hover:bg-[#EBF5FF] hover:text-[#0052A5]'
          }`
        }
      >
        {({ isActive }) => (
          <>
            <span
              className={`p-1.5 rounded-lg transition-colors ${
                isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500 group-hover:bg-white group-hover:text-[#0066CC]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
            </span>
            <span className="truncate flex-1">{item.name}</span>
          </>
        )}
      </NavLink>
    );
  }

  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-bold transition-all duration-200 cursor-pointer ${
          hasActiveChild && !isOpen
            ? 'bg-[#EBF5FF] text-[#0052A5] ring-1 ring-[#0066CC]/20'
            : hasActiveChild
              ? 'text-[#0052A5] bg-slate-50/90 hover:bg-[#EBF5FF]'
              : 'text-slate-700 hover:bg-slate-50 hover:text-[#0052A5]'
        }`}
      >
        <span
          className={`p-1.5 rounded-lg transition-colors ${
            hasActiveChild ? 'bg-[#0066CC]/12 text-[#0066CC]' : 'bg-slate-100 text-slate-500'
          }`}
        >
          {GroupIcon && <GroupIcon className="w-4 h-4 shrink-0" />}
        </span>
        <span className="truncate flex-1 text-left">{group.title}</span>
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-500">
          {group.items.length}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[#0066CC]' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="ml-5 pl-3 border-l-2 border-[#DCE6F2] space-y-1 py-1">
          {group.items.map((item, itemIdx) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={itemIdx}
                to={item.path}
                end={item.exact}
                className={({ isActive }) =>
                  `group flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-[#0052A5] to-[#0077E6] text-white shadow-sm shadow-[#0066CC]/25 translate-x-0.5'
                      : 'text-slate-600 hover:bg-[#EBF5FF] hover:text-[#0052A5]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isActive ? 'text-cyan-200' : item.highlight ? 'text-[#00AEEF]' : 'text-slate-400 group-hover:text-[#0066CC]'
                      }`}
                    />
                    <span className="truncate flex-1">{item.name}</span>
                    {item.badge && (
                      <span
                        className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-full uppercase ${
                          isActive ? 'bg-white/25 text-white' : 'bg-[#00AEEF]/15 text-[#0066CC]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      )}
    </div>
  );
}
