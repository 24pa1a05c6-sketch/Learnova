@echo off
title Learnova - Premium Digital Learning Environment
echo ========================================================
echo   LEARNOVA - STARTING UNIFIED SANCTUARY ENVIRONMENT
echo ========================================================
echo.
echo Cleaning up any lingering port processes...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5000') do (
  taskkill /f /pid %%a >nul 2>&1
)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000') do (
  taskkill /f /pid %%a >nul 2>&1
)

echo.
echo Starting Backend (Port 5000) and Frontend (Port 3000)...
echo.
call npm run dev
pause
