import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { InventoryAPI } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import FefoBadge from '../components/FefoBadge';
import {
  Boxes,
  Cpu,
  AlertTriangle,
  Clock,
  ArrowUpRight,
  ShieldCheck,
  Zap,
  Radio,
  TrendingUp,
} from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();
  const [expiryAlerts, setExpiryAlerts] = useState([]);
  const [lowStockAlerts, setLowStockAlerts] = useState([]);
  const [lots, setLots] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [expiryRes, lowStockRes, inventoryRes] = await Promise.all([
        InventoryAPI.getNearExpiryAlerts(60).catch(() => ({ data: { data: [] } })),
        InventoryAPI.getLowStockAlerts(500).catch(() => ({ data: { data: [] } })),
        InventoryAPI.getInventory().catch(() => ({ data: { data: [] } })),
      ]);

      setExpiryAlerts(expiryRes.data.data || []);
      setLowStockAlerts(lowStockRes.data.data || []);
      setLots(inventoryRes.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const totalLots = lots.length;
  const materialLots = lots.filter((l) => l.maNVL).length;
  const productLots = lots.filter((l) => l.maSanPham || l.maSP).length;

  return (
    <div className="space-y-6">
      {/* Hero Banner with Custom VNPT Smart Warehouse Artwork */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#041E42] via-[#0052A5] to-[#0077E6] text-white p-7 sm:p-8 shadow-lg border border-[#0066CC]/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <img
          src="/images/vnpt-warehouse.jpg"
          alt="Kho Thông Minh Thiết Bị Viễn Thông VNPT"
          className="absolute inset-0 w-full h-full object-cover opacity-22 mix-blend-luminosity pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#041E42]/95 via-[#0052A5]/85 to-transparent pointer-events-none" />

        <div className="space-y-3 relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-[#00AEEF]/20 text-cyan-200 border border-cyan-300/35 px-3.5 py-1 rounded-full text-xs font-bold">
            <Radio className="w-4 h-4 text-[#00AEEF]" />
            <span>VNPT SMART LOGISTICS · KHO CÔNG NGHỆ CAO HÒA LẠC</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight font-display">
            Hệ Thống Quản Lý Kho Thiết Bị & Linh Kiện VNPT
          </h1>
          <p className="text-cyan-100/90 text-xs sm:text-sm leading-relaxed font-medium">
            Quản trị tập trung Tồn kho Linh kiện bán dẫn Cleanroom & Thiết bị viễn thông iGate theo Lô/Serial, tối ưu thuật toán xuất kho ưu tiên FEFO và điều phối hạ tầng cho 63 VNPT Tỉnh/Thành phố.
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap gap-3 shrink-0">
          <button
            onClick={() => navigate('/warehouse/outbound/products')}
            className="bg-[#00AEEF] hover:bg-[#0096D1] text-white font-extrabold text-xs px-5 py-3.5 rounded-2xl transition hover:-translate-y-0.5 flex items-center gap-2 cursor-pointer shadow-lg shadow-[#00AEEF]/30"
          >
            <ArrowUpRight className="w-4 h-4" />
            <span>Điều Phối Thiết Bị VNPT</span>
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#DCE6F2] shadow-2xs hover:shadow-md transition flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tổng Lô Quản Lý</p>
            <p className="text-3xl font-black text-[#041E42] mt-1 font-display">{totalLots}</p>
            <p className="text-[11px] text-emerald-600 font-semibold mt-1 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Đồng bộ QR/RFID</span>
            </p>
          </div>
          <div className="p-3.5 bg-[#EBF5FF] text-[#0052A5] rounded-2xl">
            <Boxes className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#DCE6F2] shadow-2xs hover:shadow-md transition flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Lô Linh Kiện SMT</p>
            <p className="text-3xl font-black text-slate-800 mt-1 font-display">{materialLots}</p>
            <p className="text-[11px] text-slate-500 font-medium mt-1">Chipset, BOSA quang, PCB...</p>
          </div>
          <div className="p-3.5 bg-cyan-50 text-[#00AEEF] rounded-2xl">
            <Cpu className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#DCE6F2] shadow-2xs hover:shadow-md transition flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Lô Thiết Bị VNPT</p>
            <p className="text-3xl font-black text-slate-800 mt-1 font-display">{productLots}</p>
            <p className="text-[11px] text-slate-500 font-medium mt-1">ONT GPON, Wi-Fi 6, 5G CPE...</p>
          </div>
          <div className="p-3.5 bg-[#EBF5FF] text-[#0066CC] rounded-2xl">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-amber-200 shadow-2xs hover:shadow-md transition flex items-center justify-between border-l-4 border-l-amber-500">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Ưu Tiên Xuất FEFO</p>
            <p className="text-3xl font-black text-amber-600 mt-1 font-display">{expiryAlerts.length}</p>
            <p className="text-[11px] text-amber-700 font-semibold mt-1">Sắp đến hạn kiểm định lô</p>
          </div>
          <div className="p-3.5 bg-amber-50 text-amber-600 rounded-2xl">
            <Zap className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Widgets Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. FEFO Near Calibration/Expiry Alert List */}
        <div className="bg-white rounded-2xl border border-[#DCE6F2] p-6 space-y-4 shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-amber-100 text-amber-800 rounded-xl">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-[#041E42] text-sm">Lô Thiết Bị & Linh Kiện Ưu Tiên Xuất Trước (FEFO)</h2>
                <p className="text-[11px] text-slate-500">Các lô cần ưu tiên cấp phát trước hạn kiểm định 60 ngày tới</p>
              </div>
            </div>
            <span className="text-xs font-bold bg-amber-100 text-amber-900 px-3 py-1 rounded-full border border-amber-200">
              {expiryAlerts.length} Lô
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FBFF] text-slate-500 font-bold uppercase text-[10px]">
                <tr>
                  <th className="p-3">Mã Lô</th>
                  <th className="p-3">Thiết Bị / Linh Kiện</th>
                  <th className="p-3">Hạn Kiểm Định</th>
                  <th className="p-3 text-right">Tồn Khả Dụng</th>
                  <th className="p-3 text-center">Mức Ưu Tiên</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {expiryAlerts.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="p-5 text-center text-slate-400 font-medium">
                      Không có lô thiết bị nào sắp đến hạn tái kiểm định trong 60 ngày tới.
                    </td>
                  </tr>
                ) : (
                  expiryAlerts.map((item, idx) => {
                    const itemName = item.sanPham?.tenSanPham || item.nguyenVatLieu?.tenNVL || item.tenTonKho;
                    const daysLeft = Math.ceil((new Date(item.hanSuDung) - new Date()) / (1000 * 60 * 60 * 24));
                    return (
                      <tr key={idx} className="hover:bg-[#F3F7FC] transition-colors">
                        <td className="p-3 font-mono font-bold text-[#0052A5]">{item.maTonKho}</td>
                        <td className="p-3 font-bold text-slate-800">{itemName}</td>
                        <td className="p-3 text-slate-600 font-mono font-semibold">{item.hanSuDung}</td>
                        <td className="p-3 text-right font-bold text-slate-900">
                          {item.soLuongTonHienTai?.toLocaleString()}
                        </td>
                        <td className="p-3 text-center">
                          <FefoBadge daysLeft={daysLeft} />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* 2. Low Stock Alerts */}
        <div className="bg-white rounded-2xl border border-[#DCE6F2] p-6 space-y-4 shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-rose-100 text-rose-800 rounded-xl">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-[#041E42] text-sm">Cảnh Báo Tồn Kho Dưới Định Mức An Toàn</h2>
                <p className="text-[11px] text-slate-500">Các lô linh kiện/thiết bị cần đề nghị Nhà máy Hòa Lạc bổ sung</p>
              </div>
            </div>
            <span className="text-xs font-bold bg-rose-100 text-rose-900 px-3 py-1 rounded-full border border-rose-200">
              {lowStockAlerts.length} Lô
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FBFF] text-slate-500 font-bold uppercase text-[10px]">
                <tr>
                  <th className="p-3">Mã Lô</th>
                  <th className="p-3">Thiết Bị / Linh Kiện</th>
                  <th className="p-3 text-right">Tồn Thực Tế</th>
                  <th className="p-3 text-center">Trạng Thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {lowStockAlerts.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="p-5 text-center text-slate-400 font-medium">
                      Tồn kho ổn định, không có mặt hàng nào dưới định mức.
                    </td>
                  </tr>
                ) : (
                  lowStockAlerts.map((item, idx) => {
                    const itemName = item.sanPham?.tenSanPham || item.nguyenVatLieu?.tenNVL || item.tenTonKho;
                    return (
                      <tr key={idx} className="hover:bg-[#F3F7FC] transition-colors">
                        <td className="p-3 font-mono font-bold text-[#0052A5]">{item.maTonKho}</td>
                        <td className="p-3 font-bold text-slate-800">{itemName}</td>
                        <td className="p-3 text-right font-bold text-rose-600">
                          {item.soLuongTonHienTai?.toLocaleString()}
                        </td>
                        <td className="p-3 text-center">
                          <StatusBadge status="Tồn kho thấp" />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
