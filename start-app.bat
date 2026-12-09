@echo off
cd /d "%~dp0"
npm.cmd run dev -- --open /
if errorlevel 1 (
  echo.
  echo The app could not start. Run npm install in this folder first.
  pause
)
