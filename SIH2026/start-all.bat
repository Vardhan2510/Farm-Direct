@echo off
title FarmDirect - Launch All Services
echo ====================================================
echo Starting FarmDirect Backend and Frontend
echo ====================================================

start "FarmDirect Backend (Port 5000)" cmd /k "cd /d %~dp0backend\backend && npm run dev"
start "FarmDirect Frontend (Port 5173)" cmd /k "cd /d %~dp0sih26033-frontend && npm run dev"

echo Backend and Frontend launched in separate windows.
echo Frontend: http://localhost:5173
echo Backend:  http://localhost:5000
echo ====================================================
