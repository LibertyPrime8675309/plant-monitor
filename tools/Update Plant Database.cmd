@echo off
rem Double-click this to update the Plant record app: it fetches the newest release from GitHub (or uses the newest zip here).
rem 1.58.1: move to this file's folder first, so the updater finds it even when PowerShell cannot say where the script is.
pushd "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0update-plant-database.ps1" %*
popd
echo.
pause
