# =======================================================
# SmartPay Digital Wallet - GitHub Push PowerShell Script
# =======================================================

Write-Host "=======================================================" -ForegroundColor Cyan
Write-Host "   SmartPay Digital Wallet - GitHub Push Utility       " -ForegroundColor Cyan
Write-Host "=======================================================" -ForegroundColor Cyan
Write-Host ""

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host "[ERROR] Git is not installed or not in your PATH!" -ForegroundColor Red
    Write-Host "Please install Git from https://git-scm.com/ and rerun." -ForegroundColor Yellow
    exit 1
}

Set-Location "c:\Digital wallet"

if (-not (Test-Path ".git")) {
    Write-Host "[*] Initializing Git repository..." -ForegroundColor Yellow
    git init
} else {
    Write-Host "[*] Existing Git repository detected." -ForegroundColor Green
}

# Ensure git config
$userName = git config user.name
$userEmail = git config user.email

if ([string]::IsNullOrWhiteSpace($userName)) {
    $userName = Read-Host "Enter your Git Name (e.g. John Doe)"
    git config user.name "$userName"
}
if ([string]::IsNullOrWhiteSpace($userEmail)) {
    $userEmail = Read-Host "Enter your Git Email (e.g. john@example.com)"
    git config user.email "$userEmail"
}

# Remote repository check
$remoteUrl = git remote get-url origin 2>$null
if (-not $remoteUrl) {
    Write-Host ""
    Write-Host "Create a new empty repository on GitHub (https://github.com/new)" -ForegroundColor Yellow
    $remoteUrl = Read-Host "Paste your GitHub repository URL (e.g. https://github.com/username/smartpay-wallet.git)"
    if ([string]::IsNullOrWhiteSpace($remoteUrl)) {
        Write-Host "[ERROR] Repository URL cannot be empty!" -ForegroundColor Red
        exit 1
    }
    git remote add origin $remoteUrl
    Write-Host "[OK] Remote origin set to: $remoteUrl" -ForegroundColor Green
} else {
    Write-Host "[OK] Current remote origin: $remoteUrl" -ForegroundColor Green
}

Write-Host ""
Write-Host "[*] Staging files..." -ForegroundColor Yellow
git add .

Write-Host "[*] Creating commit..." -ForegroundColor Yellow
git commit -m "feat: Production-ready SmartPay Digital Wallet Management System (Spring Boot + React)"

Write-Host "[*] Setting branch to main..." -ForegroundColor Yellow
git branch -M main

Write-Host "[*] Pushing to GitHub (origin main)..." -ForegroundColor Yellow
git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "=======================================================" -ForegroundColor Green
    Write-Host " [SUCCESS] Code pushed successfully to GitHub!         " -ForegroundColor Green
    Write-Host "=======================================================" -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "[!] If prompted, authenticate with GitHub in your browser or PAT." -ForegroundColor Yellow
}
