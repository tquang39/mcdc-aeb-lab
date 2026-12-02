@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ========================================================
echo   PHONG THI NGHIEM MC/DC - HE THONG PHANH KHAN CAP AEB
echo ========================================================
if not exist "node_modules" (
  echo [1/2] Dang cai dat thu vien lan dau...
  call npm install
)
echo [2/2] Dang khoi dong ung dung web tai http://localhost:5173 ...
start "" "http://localhost:5173"
call npm run dev -- --port 5173
pause
