@echo off
title SmartPay - System Launcher
color 0B
echo ================================================================
echo       SmartPay - Digital Wallet & Payment Management System
echo ================================================================
echo.
echo [1/3] Opening Interactive App in your default web browser...
start "" "c:\Digital wallet\smartpay-preview.html"
echo.
echo [2/3] Launching Spring Boot Backend (Port 8080)...
start "SmartPay Backend" cmd /k "cd /d c:\Digital wallet\backend && mvn spring-boot:run"
echo.
echo [3/3] Launching React Vite Frontend (Port 5173)...
start "SmartPay Frontend" cmd /k "cd /d c:\Digital wallet\frontend && npm install && npm run dev"
echo.
echo ================================================================
echo Success! The application servers are starting in separate windows.
echo - Frontend URL: http://localhost:5173
echo - Backend API:  http://localhost:8080/api
echo - H2 Database:  http://localhost:8080/h2-console
echo ================================================================
pause

