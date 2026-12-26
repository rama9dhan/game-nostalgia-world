@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>nul
if errorlevel 1 goto neednode
where npm.cmd >nul 2>nul
if errorlevel 1 goto neednode
if not exist "node_modules\.bin\vite.cmd" (
  echo Memasang dependensi untuk pertama kali...
  call npm.cmd ci --no-audit --no-fund
  if errorlevel 1 goto failed
)
if not exist "dist\index.html" (
  echo Membuat build lokal...
  call npm.cmd run build
  if errorlevel 1 goto failed
)
node.exe play.mjs --open
if errorlevel 1 goto failed
exit /b 0
:neednode
echo Instal Node.js 22.12+ atau 24 beserta npm.
:failed
pause
exit /b 1
