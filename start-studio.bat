@echo off
chcp 65001 >nul
title AN Creative - Content Studio
cd /d "%~dp0"

where python >nul 2>nul
if %errorlevel%==0 (
  python server.py
  goto :done
)

where py >nul 2>nul
if %errorlevel%==0 (
  py server.py
  goto :done
)

echo.
echo Python nahi mila. Kripya Python install karein ya "python server.py" manually chalayein.
echo.
pause
exit /b 1

:done
echo.
pause
