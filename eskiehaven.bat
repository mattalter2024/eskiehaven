@echo off
setlocal
REM EskieHaven — Windows Double-Click Self-Executable Launcher
set "SCRIPT_DIR=%~dp0"

if exist "%SCRIPT_DIR%eskiehaven.exe" (
  "%SCRIPT_DIR%eskiehaven.exe" %*
  exit /b %errorlevel%
)

if exist "%SCRIPT_DIR%dist\eskiehaven-windows-amd64.exe" (
  "%SCRIPT_DIR%dist\eskiehaven-windows-amd64.exe" %*
  exit /b %errorlevel%
)

powershell -NoProfile -ExecutionPolicy Bypass -File "%SCRIPT_DIR%eskiehaven.ps1" %*
