@echo off
setlocal enabledelayedexpansion
title SmartPay - Push Code to GitHub

echo =======================================================
echo    SmartPay Digital Wallet - GitHub Push Utility
echo =======================================================
echo.

where git >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Git is not installed or not in PATH!
    echo Please install Git from https://git-scm.com/ and try again.
    echo.
    pause
    exit /b 1
)

cd /d "c:\Digital wallet"

if not exist ".git" (
    echo [*] Initializing Git repository...
    git init
) else (
    echo [*] Existing Git repository detected.
)

echo.
echo [*] Checking Git user configuration...
for /f "tokens=*" %%i in ('git config user.name') do set GIT_USER=%%i
for /f "tokens=*" %%i in ('git config user.email') do set GIT_EMAIL=%%i

if "%GIT_USER%"=="" (
    set /p GIT_USER="Enter your Git Name (e.g. John Doe): "
    git config user.name "!GIT_USER!"
)
if "%GIT_EMAIL%"=="" (
    set /p GIT_EMAIL="Enter your Git Email (e.g. john@example.com): "
    git config user.email "!GIT_EMAIL!"
)

echo.
echo [*] Checking remote repository 'origin'...
git remote get-url origin >nul 2>nul
if %errorlevel% neq 0 (
    echo.
    echo Please create a new empty repository on GitHub:
    echo 1. Go to https://github.com/new
    echo 2. Name your repository (e.g. smartpay-wallet)
    echo 3. Do NOT initialize with README, .gitignore, or license.
    echo.
    set /p REPO_URL="Paste your GitHub repository URL (e.g. https://github.com/username/smartpay-wallet.git): "
    if "!REPO_URL!"=="" (
        echo [ERROR] Repository URL cannot be empty!
        pause
        exit /b 1
    )
    git remote add origin !REPO_URL!
    echo [OK] Remote origin set to: !REPO_URL!
) else (
    for /f "tokens=*" %%r in ('git remote get-url origin') do set CURRENT_REMOTE=%%r
    echo [OK] Current remote origin: !CURRENT_REMOTE!
)

echo.
echo [*] Staging all files...
git add .

echo.
echo [*] Creating commit...
git commit -m "feat: Production-ready SmartPay Digital Wallet Management System (Spring Boot + React)"

echo.
echo [*] Renaming default branch to 'main'...
git branch -M main

echo.
echo [*] Pushing code to GitHub...
git push -u origin main

if %errorlevel% equ 0 (
    echo.
    echo =======================================================
    echo  [SUCCESS] Code successfully pushed to GitHub!
    echo =======================================================
) else (
    echo.
    echo [WARNING] Push failed or authentication needed.
    echo If prompted, sign in via your browser or Personal Access Token (PAT).
    echo To push with force if needed: git push -u origin main --force
)

echo.
pause
