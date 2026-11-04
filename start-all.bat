@echo off
title Secure Textile Quality Inspection Management System
echo =========================================================================
echo   Starting Secure Textile Quality Inspection Management System (MERN)
echo =========================================================================
echo.
echo Launching Backend Server on port 5000...
start cmd /k "title Textile Backend Server && set PATH=C:\Program Files\nodejs;%%PATH%% && cd backend && npm start"

echo Waiting for backend initialization...
timeout /t 3 /nobreak >nul

echo Launching Frontend Web Client on port 3000...
start cmd /k "title Textile Frontend Client && set PATH=C:\Program Files\nodejs;%%PATH%% && cd frontend && npm run dev"

echo.
echo =========================================================================
echo   System running:
echo   - Backend API: http://localhost:5000/api/health
echo   - Web Client:  http://localhost:3000
echo =========================================================================
timeout /t 5

