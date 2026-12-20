@echo off
chcp 65001 >nul
title VNPT Enterprise ERP - Khoi Dong He Thong (MongoDB)
echo ================================================================
echo     HE THONG VNPT ENTERPRISE ERP (KHO - SAN XUAT - NHAN SU)
echo     Stack: React 19 + Express 5 + MongoDB (Mongoose)
echo ================================================================
echo.

echo [1/3] Kiem tra dich vu MongoDB (127.0.0.1:27017)...
powershell -NoProfile -Command "if (Test-NetConnection -ComputerName 127.0.0.1 -Port 27017 -InformationLevel Quiet) { exit 0 } else { exit 1 }"
if errorlevel 1 (
    echo [LOI] Khong ket noi duoc MongoDB tren cong 27017.
    echo Hay mo Services ^(services.msc^) va khoi dong "MongoDB Server".
    pause
    exit /b 1
)
echo [OK] MongoDB dang hoat dong tren 127.0.0.1:27017!

echo.
echo [2/3] Khoi dong Backend (Node.js + Express 5 API tren http://localhost:8000)...
start "VNPT ERP Backend (MongoDB)" /D "%~dp0HT QL Kho\BE" cmd /k "npm run dev"

echo [3/3] Khoi dong Frontend (React 19 + Vite 8 tren http://localhost:5173)...
start "VNPT ERP Frontend (React)" /D "%~dp0HT QL Kho\FE" cmd /k "npm run dev"

echo.
echo ================================================================
echo Da khoi dong thanh cong VNPT Enterprise ERP!
echo - Frontend URL: http://localhost:5173
echo - Backend API:  http://localhost:8000
echo - Health Check: http://localhost:8000/api/health
echo - MongoDB URI:  mongodb://127.0.0.1:27017/vnpt_erp
echo ================================================================
echo.
powershell -NoProfile -Command "Start-Sleep -Seconds 3"
start http://localhost:5173
