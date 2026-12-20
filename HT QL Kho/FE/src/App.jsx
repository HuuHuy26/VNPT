import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import ERPHeader from './components/ERPHeader';
import Sidebar from './components/Sidebar';
import ProductionLayout from './components/ProductionLayout';
import HRSidebar from './components/HRSidebar';
import PortalHome from './pages/PortalHome';

// 1. Warehouse Subsystem Pages (Quản lý Kho Thông Minh)
import Dashboard from './pages/Dashboard';
import Materials from './pages/MasterData/Materials';
import Products from './pages/MasterData/Products';
import Suppliers from './pages/MasterData/Suppliers';
import Warehouses from './pages/MasterData/Warehouses';
import InboundRawMaterials from './pages/Inbound/RawMaterials';
import InboundProducts from './pages/Inbound/Products';
import OutboundRawMaterials from './pages/Outbound/RawMaterials';
import OutboundProducts from './pages/Outbound/Products';
import InventoryLots from './pages/Inventory/Lots';
import Alerts from './pages/Inventory/Alerts';
import Reports from './pages/Reports';

// 2. Production Subsystem Pages (Quản lý Sản xuất Thiết bị Viễn thông)
import ProductionDashboard from './pages/Production/ProductionDashboard';
import ProductionOrders from './pages/Production/ProductionOrders';
import ProductionStages from './pages/Production/ProductionStages';
import MaterialRequests from './pages/Production/MaterialRequests';
import SemiFinishedGoods from './pages/Production/SemiFinishedGoods';
import QualityControl from './pages/Production/QualityControl';
import ProductionReports from './pages/Production/ProductionReports';
import ProductionProducts from './pages/Production/ProductionProducts';
import WarehouseReplenishments from './pages/Production/WarehouseReplenishments';

// 3. HR Subsystem Pages (Quản lý Nhân sự & Tiền lương)
import HRDashboard from './modules/HR/pages/Dashboard';
import HREmployees from './modules/HR/pages/Employees';
import HRDepartments from './modules/HR/pages/Departments';
import HRContracts from './modules/HR/pages/Contracts';
import HRTimesheets from './modules/HR/pages/Timesheets';
import HRPayroll from './modules/HR/pages/Payroll';
import HRReports from './modules/HR/pages/Reports';
import HRAccounts from './modules/HR/pages/Accounts';

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function WarehousePage({ children }) {
  return (
    <div className="min-h-screen bg-[#F3F7FC] flex flex-col">
      <ERPHeader module="warehouse" />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-6 overflow-y-auto max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
}

function HRPage({ children }) {
  return (
    <div className="min-h-screen bg-[#F3F7FC] flex flex-col">
      <ERPHeader module="hr" />
      <div className="flex flex-1">
        <HRSidebar />
        <main className="flex-1 p-6 overflow-y-auto max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<ProtectedRoute><PortalHome /></ProtectedRoute>} />

          {/* Phân hệ 1: Quản lý Kho (WMS) */}
          <Route path="/warehouse" element={<ProtectedRoute><WarehousePage><Dashboard /></WarehousePage></ProtectedRoute>} />
          <Route path="/warehouse/master-data/materials" element={<ProtectedRoute><WarehousePage><Materials /></WarehousePage></ProtectedRoute>} />
          <Route path="/warehouse/master-data/products" element={<ProtectedRoute><WarehousePage><Products /></WarehousePage></ProtectedRoute>} />
          <Route path="/warehouse/master-data/suppliers" element={<ProtectedRoute><WarehousePage><Suppliers /></WarehousePage></ProtectedRoute>} />
          <Route path="/warehouse/master-data/warehouses" element={<ProtectedRoute><WarehousePage><Warehouses /></WarehousePage></ProtectedRoute>} />
          <Route path="/warehouse/inbound/materials" element={<ProtectedRoute><WarehousePage><InboundRawMaterials /></WarehousePage></ProtectedRoute>} />
          <Route path="/warehouse/inbound/products" element={<ProtectedRoute><WarehousePage><InboundProducts /></WarehousePage></ProtectedRoute>} />
          <Route path="/warehouse/outbound/materials" element={<ProtectedRoute><WarehousePage><OutboundRawMaterials /></WarehousePage></ProtectedRoute>} />
          <Route path="/warehouse/outbound/products" element={<ProtectedRoute><WarehousePage><OutboundProducts /></WarehousePage></ProtectedRoute>} />
          <Route path="/warehouse/inventory/lots" element={<ProtectedRoute><WarehousePage><InventoryLots /></WarehousePage></ProtectedRoute>} />
          <Route path="/warehouse/inventory/alerts" element={<ProtectedRoute><WarehousePage><Alerts /></WarehousePage></ProtectedRoute>} />
          <Route path="/warehouse/inventory/replenishments" element={<ProtectedRoute><WarehousePage><Alerts defaultView="replenishments" /></WarehousePage></ProtectedRoute>} />
          <Route path="/warehouse/reports/summary" element={<ProtectedRoute><WarehousePage><Reports /></WarehousePage></ProtectedRoute>} />

          {/* Alias ngắn gọn cho các đường dẫn Kho */}
          <Route path="/master-data/materials" element={<Navigate to="/warehouse/master-data/materials" replace />} />
          <Route path="/master-data/products" element={<Navigate to="/warehouse/master-data/products" replace />} />
          <Route path="/master-data/suppliers" element={<Navigate to="/warehouse/master-data/suppliers" replace />} />
          <Route path="/master-data/warehouses" element={<Navigate to="/warehouse/master-data/warehouses" replace />} />
          <Route path="/inbound/materials" element={<Navigate to="/warehouse/inbound/materials" replace />} />
          <Route path="/inbound/products" element={<Navigate to="/warehouse/inbound/products" replace />} />
          <Route path="/outbound/materials" element={<Navigate to="/warehouse/outbound/materials" replace />} />
          <Route path="/outbound/products" element={<Navigate to="/warehouse/outbound/products" replace />} />
          <Route path="/inventory/lots" element={<Navigate to="/warehouse/inventory/lots" replace />} />
          <Route path="/inventory/alerts" element={<Navigate to="/warehouse/inventory/alerts" replace />} />
          <Route path="/inventory/replenishments" element={<Navigate to="/warehouse/inventory/replenishments" replace />} />
          <Route path="/reports/summary" element={<Navigate to="/warehouse/reports/summary" replace />} />

          {/* Phân hệ 2: Quản lý Sản xuất Thiết bị Viễn thông (MES) */}
          <Route path="/production" element={<ProtectedRoute><ProductionLayout><ProductionDashboard /></ProductionLayout></ProtectedRoute>} />
          <Route path="/production/products" element={<ProtectedRoute><ProductionLayout><ProductionProducts /></ProductionLayout></ProtectedRoute>} />
          <Route path="/production/warehouse-replenishments" element={<ProtectedRoute><ProductionLayout><WarehouseReplenishments /></ProductionLayout></ProtectedRoute>} />
          <Route path="/production/orders" element={<ProtectedRoute><ProductionLayout><ProductionOrders /></ProductionLayout></ProtectedRoute>} />
          <Route path="/production/stages" element={<ProtectedRoute><ProductionLayout><ProductionStages /></ProductionLayout></ProtectedRoute>} />
          <Route path="/production/material-requests" element={<ProtectedRoute><ProductionLayout><MaterialRequests /></ProductionLayout></ProtectedRoute>} />
          <Route path="/production/semi-finished" element={<ProtectedRoute><ProductionLayout><SemiFinishedGoods /></ProductionLayout></ProtectedRoute>} />
          <Route path="/production/quality-control" element={<ProtectedRoute><ProductionLayout><QualityControl defaultTab="qc" /></ProductionLayout></ProtectedRoute>} />
          <Route path="/production/handovers" element={<ProtectedRoute><ProductionLayout><QualityControl defaultTab="handover" /></ProductionLayout></ProtectedRoute>} />
          <Route path="/production/compensations" element={<ProtectedRoute><ProductionLayout><QualityControl defaultTab="compensation" /></ProductionLayout></ProtectedRoute>} />
          <Route path="/production/reports" element={<ProtectedRoute><ProductionLayout><ProductionReports /></ProductionLayout></ProtectedRoute>} />

          {/* Phân hệ 3: Quản lý Nhân sự & Tiền lương (HRM) */}
          <Route path="/hr" element={<ProtectedRoute><HRPage><HRDashboard /></HRPage></ProtectedRoute>} />
          <Route path="/hr/employees" element={<ProtectedRoute><HRPage><HREmployees /></HRPage></ProtectedRoute>} />
          <Route path="/hr/departments" element={<ProtectedRoute><HRPage><HRDepartments /></HRPage></ProtectedRoute>} />
          <Route path="/hr/contracts" element={<ProtectedRoute><HRPage><HRContracts /></HRPage></ProtectedRoute>} />
          <Route path="/hr/timesheets" element={<ProtectedRoute><HRPage><HRTimesheets /></HRPage></ProtectedRoute>} />
          <Route path="/hr/payroll" element={<ProtectedRoute><HRPage><HRPayroll /></HRPage></ProtectedRoute>} />
          <Route path="/hr/reports" element={<ProtectedRoute><HRPage><HRReports /></HRPage></ProtectedRoute>} />
          <Route path="/hr/accounts" element={<ProtectedRoute><HRPage><HRAccounts /></HRPage></ProtectedRoute>} />

          {/* Fallback về Cổng Portal VNPT */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
