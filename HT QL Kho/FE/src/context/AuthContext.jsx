import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('vnpt_erp_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return null;
      }
    }
    return null;
  });

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (user) {
      localStorage.setItem('vnpt_erp_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('vnpt_erp_user');
      if (location.pathname !== '/login') {
        navigate('/login', { replace: true });
      }
    }
  }, [user, navigate, location]);

  const login = (userData) => {
    setUser(userData);
    navigate('/');
  };

  const logout = () => {
    setUser(null);
  };

  const hasPermission = (module, action) => {
    if (!user) return false;
    if (['Admin', 'Quản trị viên', 'Tổng Giám Đốc'].includes(user.vaiTro)) return true;

    // 1. Phân hệ Quản lý Kho (Warehouse)
    if (module === 'warehouse') {
      if (['Quản lý kho', 'Quản lý', 'Trưởng Trung Tâm Kho Vận'].includes(user.vaiTro)) return true;
      if (['Nhân viên kho', 'Nhân viên', 'Kỹ sư kho'].includes(user.vaiTro)) {
        if (action === 'approve' || action === 'reject') return false;
        return true;
      }
      return true;
    }

    // 2. Phân hệ Quản lý Sản xuất (Production)
    if (module === 'production') {
      if (['Quản lý sản xuất', 'Giám Đốc Nhà Máy'].includes(user.vaiTro)) return true;
      if (['Nhân viên sản xuất', 'Trưởng ca SMT'].includes(user.vaiTro)) {
        if (action === 'approve') return false;
        return true;
      }
      return true;
    }

    // 3. Phân hệ Quản lý Nhân sự (HR)
    if (module === 'hr') {
      if (['Quản lý nhân sự', 'QuanLyNhanSu', 'Chuyên viên nhân sự', 'ChuyenVienNhanSu'].includes(user.vaiTro)) {
        return true;
      }
    }

    return false;
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, hasPermission }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
