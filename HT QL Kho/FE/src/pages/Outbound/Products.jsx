import React, { useEffect, useState, useMemo } from 'react';
import { OutboundAPI, InventoryAPI, MasterDataAPI } from '../../services/api';
import { Truck, CheckCircle2, Zap, Plus, XCircle, Building2 } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import FefoBadge from '../../components/FefoBadge';
import Pagination from '../../components/Pagination';
import { useAuth } from '../../context/AuthContext';

const VNPT_UNITS = [
  'VNPT Hà Nội (Trung tâm Kinh doanh & Hạ tầng)',
  'VNPT TP. Hồ Chí Minh',
  'VNPT Đà Nẵng',
  'Tổng Công Ty Hạ Tầng Mạng VNPT-Net',
  'Tổng Công Ty Dịch Vụ Viễn Thông VNPT VinaPhone',
  'VNPT Hải Phòng',
  'VNPT Cần Thơ',
];

export default function OutboundProducts() {
  const { hasPermission, user } = useAuth();
  const canApprove = hasPermission('warehouse', 'approve');

  const [dispatches, setDispatches] = useState([]);
  const [fefoSuggestions, setFefoSuggestions] = useState([]);
  const [productLots, setProductLots] = useState([]);
  const [productsList, setProductsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFefoModal, setShowFefoModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState('SP001');

  const [form, setForm] = useState({
    donViNhan: VNPT_UNITS[0],
    maTonKho: '',
    soLuong: 100,
    ghiChu: '',
  });

  useEffect(() => {
    fetchDispatches();
    fetchFefoSuggestions('SP001');
    MasterDataAPI.getProducts()
      .then((res) => setProductsList(res.data.data || []))
      .catch(console.error);
    InventoryAPI.getInventory({ type: 'product' })
      .then((res) => {
        const available = (res.data?.data || []).filter((l) => l.soLuongTonHienTai > 0);
        setProductLots(available);
        if (available.length > 0) {
          setForm((prev) => ({ ...prev, maTonKho: available[0].maTonKho }));
        }
      })
      .catch(console.error);
  }, []);

  const fetchDispatches = async () => {
    setLoading(true);
    try {
      const res = await OutboundAPI.getProductDispatches();
      setDispatches(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const totalPages = Math.ceil(dispatches.length / pageSize) || 1;
  const paginatedDispatches = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return dispatches.slice(start, start + pageSize);
  }, [dispatches, currentPage, pageSize]);

  const fetchFefoSuggestions = async (maSP) => {
    try {
      const res = await InventoryAPI.getFefoSuggestions({ maSP });
      setFefoSuggestions(res.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateDispatch = async (e) => {
    e.preventDefault();
    try {
      await OutboundAPI.createProductDispatch({
        donViNhan: form.donViNhan,
        maNVTao: user?.maNV || 'NV001',
        ghiChu: form.ghiChu || `Điều phối thiết bị cho ${form.donViNhan}`,
        items: [
          {
            maTonKho: form.maTonKho,
            soLuong: Number(form.soLuong),
            ghiChu: 'Xuất theo thứ tự lô ưu tiên FEFO',
          },
        ],
      });
      setShowCreateModal(false);
      fetchDispatches();
    } catch (err) {
      alert('Lỗi lập phiếu điều phối: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleApprove = async (id) => {
    try {
      await OutboundAPI.approveProductDispatch(id);
      fetchDispatches();
    } catch (err) {
      alert('Lỗi duyệt phiếu: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleReject = async (id) => {
    const lyDo = window.prompt('Nhập lý do từ chối phiếu xuất thiết bị:', 'Chưa đủ hồ sơ điều chuyển');
    if (lyDo === null) return;
    try {
      await OutboundAPI.rejectProductDispatch(id, { lyDo });
      fetchDispatches();
    } catch (err) {
      alert('Lỗi từ chối phiếu: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleComplete = async (id) => {
    if (window.confirm(`Xác nhận xuất kho điều phối thiết bị theo phiếu ${id}? Tồn kho sẽ trừ trực tiếp trên lô.`)) {
      try {
        await OutboundAPI.completeProductDispatch(id);
        fetchDispatches();
      } catch (err) {
        alert('Lỗi xuất kho: ' + (err.response?.data?.message || err.message));
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#DCE6F2] shadow-2xs">
        <div>
          <h1 className="text-xl font-black text-[#041E42] flex items-center gap-2 font-display">
            <Truck className="w-6 h-6 text-[#0066CC]" />
            <span>Xuất Kho Điều Phối Thiết Bị Cho Đơn Vị Viễn Thông VNPT (FEFO)</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Cấp phát thiết bị ONT GPON, Mesh Wi-Fi 6, 5G CPE, SmartBox cho các VNPT Tỉnh/TP và VNPT-Net theo lô ưu tiên FEFO
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => setShowFefoModal(true)}
            className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
          >
            <Zap className="w-4 h-4" />
            <span>Tra Cứu Lô Gợi Ý FEFO</span>
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-gradient-to-r from-[#0052A5] to-[#0077E6] hover:opacity-95 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm transition flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Lập Phiếu Điều Phối</span>
          </button>
        </div>
      </div>

      {/* FEFO Quick Recommendation Cards */}
      <div className="bg-[#EBF5FF]/70 border border-[#0066CC]/20 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-[#0066CC]" />
            <h3 className="font-bold text-[#041E42] text-xs uppercase tracking-wide">
              Top Lô Thiết Bị Ưu Tiên Xuất Cấp Phát Trước Theo Chu Kỳ Kiểm Định (FEFO)
            </h3>
          </div>
          <span className="text-[11px] text-[#0052A5] font-semibold">Chu kỳ bảo hành / kiểm định gần nhất</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {fefoSuggestions.slice(0, 3).map((lot, idx) => {
            const daysLeft = Math.ceil((new Date(lot.hanSuDung) - new Date()) / (1000 * 60 * 60 * 24));
            return (
              <div key={idx} className="bg-white p-3.5 rounded-xl border border-[#DCE6F2] shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-[#0052A5] text-xs">{lot.maTonKho}</span>
                  <FefoBadge daysLeft={daysLeft} />
                </div>
                <p className="text-xs font-semibold text-slate-800">{lot.tenTonKho}</p>
                <div className="flex justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                  <span>
                    Hạn kiểm định: <b className="text-slate-800">{lot.hanSuDung}</b>
                  </span>
                  <span>
                    Tồn: <b className="text-emerald-700">{lot.soLuongTonHienTai?.toLocaleString()}</b>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dispatch List Table */}
      <div className="bg-white rounded-2xl border border-[#DCE6F2] shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FBFF] text-slate-500 font-bold uppercase text-[10px] border-b border-[#DCE6F2]">
              <tr>
                <th className="p-3.5">Mã Phiếu Xuất</th>
                <th className="p-3.5">Đơn Vị VNPT Tiếp Nhận</th>
                <th className="p-3.5">Ngày Điều Phối</th>
                <th className="p-3.5">Chi Tiết Lô Thiết Bị Xuất</th>
                <th className="p-3.5 text-center">Trạng Thái</th>
                <th className="p-3.5 text-center">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="p-5 text-center text-slate-400">
                    Đang tải danh sách phiếu xuất thiết bị...
                  </td>
                </tr>
              ) : dispatches.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-5 text-center text-slate-400">
                    Chưa có phiếu xuất điều phối thiết bị nào.
                  </td>
                </tr>
              ) : (
                paginatedDispatches.map((d) => (
                  <tr key={d.maPhieuXuatSP} className="hover:bg-[#F3F7FC] transition">
                    <td className="p-3.5 font-mono font-bold text-[#0052A5]">{d.maPhieuXuatSP}</td>
                    <td className="p-3.5">
                      <div className="font-bold text-slate-800 flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-[#0066CC] shrink-0" />
                        <span>{d.donViNhan || 'VNPT Tỉnh / Thành phố'}</span>
                      </div>
                      {d.ghiChu && <div className="text-[11px] text-slate-500 mt-0.5">{d.ghiChu}</div>}
                    </td>
                    <td className="p-3.5 text-slate-600 font-mono">{d.ngayXuat}</td>
                    <td className="p-3.5 space-y-1">
                      {d.chi_tiets?.map((item, idx) => (
                        <div
                          key={idx}
                          className="bg-[#EBF5FF] px-2.5 py-1.5 rounded-lg font-mono text-[11px] border border-[#0066CC]/20"
                        >
                          <span className="font-bold text-[#0052A5]">{item.maTonKho}</span>:{' '}
                          <b>{item.soLuong?.toLocaleString()}</b> thiết bị
                        </div>
                      ))}
                    </td>
                    <td className="p-3.5 text-center">
                      <StatusBadge status={d.trangThai} />
                    </td>
                    <td className="p-3.5 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        {d.trangThai === 'Chờ duyệt' && canApprove && (
                          <>
                            <button
                              onClick={() => handleApprove(d.maPhieuXuatSP)}
                              className="bg-[#0066CC] hover:bg-[#0052A5] text-white font-semibold px-2.5 py-1.5 rounded-lg text-[11px] transition cursor-pointer"
                            >
                              Duyệt
                            </button>
                            <button
                              onClick={() => handleReject(d.maPhieuXuatSP)}
                              className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold px-2.5 py-1.5 rounded-lg text-[11px] transition cursor-pointer"
                            >
                              Từ chối
                            </button>
                          </>
                        )}
                        {d.trangThai === 'Đã duyệt' && (
                          <button
                            onClick={() => handleComplete(d.maPhieuXuatSP)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-3 py-1.5 rounded-lg text-[11px] shadow-2xs transition inline-flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Xuất Kho</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="p-3 border-t border-slate-100">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            pageSize={pageSize}
            totalItems={dispatches.length}
            onPageChange={setCurrentPage}
            onPageSizeChange={setPageSize}
          />
        </div>
      </div>

      {/* Create Dispatch Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 space-y-4 border border-[#DCE6F2]">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#041E42] flex items-center gap-2">
                <Truck className="w-5 h-5 text-[#0066CC]" />
                <span>Lập Phiếu Điều Phối Thiết Bị VNPT</span>
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateDispatch} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Đơn vị VNPT tiếp nhận thiết bị</label>
                <select
                  value={form.donViNhan}
                  onChange={(e) => setForm({ ...form, donViNhan: e.target.value })}
                  className="w-full bg-[#F8FBFF] border border-[#DCE6F2] rounded-xl p-2.5 font-medium"
                >
                  {VNPT_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Chọn Lô Thiết Bị Xuất Kho</label>
                <select
                  value={form.maTonKho}
                  onChange={(e) => setForm({ ...form, maTonKho: e.target.value })}
                  required
                  className="w-full bg-[#F8FBFF] border border-[#DCE6F2] rounded-xl p-2.5 font-medium"
                >
                  {productLots.map((lot) => (
                    <option key={lot.maTonKho} value={lot.maTonKho}>
                      {lot.maTonKho} — {lot.tenTonKho} (Tồn: {lot.soLuongTonHienTai})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Số lượng thiết bị điều phối</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={form.soLuong}
                  onChange={(e) => setForm({ ...form, soLuong: e.target.value })}
                  className="w-full bg-[#F8FBFF] border border-[#DCE6F2] rounded-xl p-2.5 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Ghi chú điều động</label>
                <input
                  type="text"
                  value={form.ghiChu}
                  onChange={(e) => setForm({ ...form, ghiChu: e.target.value })}
                  placeholder="VD: Phục vụ mở rộng hạ tầng băng rộng FiberVNN Quý 4"
                  className="w-full bg-[#F8FBFF] border border-[#DCE6F2] rounded-xl p-2.5 font-medium"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#0052A5] to-[#0077E6] text-white font-bold shadow-sm cursor-pointer"
                >
                  Tạo Phiếu Xuất
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FEFO Modal Lookup */}
      {showFefoModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-xl w-full p-6 space-y-4 border border-[#DCE6F2]">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#041E42] flex items-center gap-2">
                <Zap className="w-5 h-5 text-[#0066CC]" />
                <span>Tra Cứu Lô Thiết Bị Ưu Tiên Xuất Trước (FEFO)</span>
              </h3>
              <button
                onClick={() => setShowFefoModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-700">Chọn Thiết Bị Viễn Thông Cần Tra Cứu:</label>
              <select
                value={selectedProduct}
                onChange={(e) => {
                  setSelectedProduct(e.target.value);
                  fetchFefoSuggestions(e.target.value);
                }}
                className="w-full bg-[#F8FBFF] border border-[#DCE6F2] rounded-xl p-2.5 text-xs font-medium"
              >
                {productsList.length > 0 ? (
                  productsList.map((p) => (
                    <option key={p.maSanPham} value={p.maSanPham}>
                      {p.maSanPham} - {p.tenSanPham}
                    </option>
                  ))
                ) : (
                  <>
                    <option value="SP001">SP001 - Modem Quang GPON ONT iGate GW040-H</option>
                    <option value="SP002">SP002 - Thiết Bị Mesh Wi-Fi 6 iGate EW12ST</option>
                  </>
                )}
              </select>

              <div className="divide-y border border-[#DCE6F2] rounded-xl overflow-hidden max-h-60 overflow-y-auto">
                {fefoSuggestions.length === 0 ? (
                  <p className="p-4 text-center text-slate-400 text-xs">
                    Không có lô tồn kho khả dụng cho thiết bị này.
                  </p>
                ) : (
                  fefoSuggestions.map((lot, idx) => {
                    const daysLeft = Math.ceil((new Date(lot.hanSuDung) - new Date()) / (1000 * 60 * 60 * 24));
                    return (
                      <div key={idx} className="p-3 bg-white flex items-center justify-between text-xs">
                        <div>
                          <span className="font-mono font-bold text-[#0052A5]">{lot.maTonKho}</span>
                          <p className="text-slate-500 text-[11px] mt-0.5">
                            NSX: {lot.ngaySanXuat} | Hạn kiểm định: <b>{lot.hanSuDung}</b>
                          </p>
                        </div>
                        <div className="text-right space-y-1">
                          <p className="font-bold text-emerald-700">
                            {lot.soLuongTonHienTai?.toLocaleString()} Thiết bị
                          </p>
                          <FefoBadge daysLeft={daysLeft} />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
