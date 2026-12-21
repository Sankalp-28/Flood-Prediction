
@echo off
setlocal
title FloodSense Launcher

set "ROOT=%~dp0"
set "BACKEND=%ROOT%backend"
set "FRONTEND=%ROOT%frontend"
set "PYTHON=%BACKEND%\.venv\Scripts\python.exe"

echo.
echo =====================================
echo       FLOODSENSE LOCAL LAUNCHER
echo =====================================
echo.

:: Check required files

if not exist "%FRONTEND%\package.json" (
    echo ERROR: Frontend package.json not found!
    pause
    exit /b 1
)

if not exist "%BACKEND%\main.py" (
    echo ERROR: Backend main.py not found!
    pause
    exit /b 1
)

if not exist "%PYTHON%" (
    echo ERROR: Python virtual environment not found!
    echo Run the Python setup first.
    pause
    exit /b 1
)

:: Start Backend

echo Starting FloodSense Backend...

start "FloodSense Backend" /D "%BACKEND%" cmd /k ""%PYTHON%" -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload"

:: Wait for backend startup

timeout /t 5 /nobreak >nul

:: Start Frontend

echo Starting FloodSense Frontend...

if not exist "%FRONTEND%\node_modules" (
    echo Installing frontend dependencies...
    start "FloodSense Frontend Setup" /D "%FRONTEND%" cmd /k "npm install --legacy-peer-deps && npm run dev -- --host 127.0.0.1"
) else (
    start "FloodSense Frontend" /D "%FRONTEND%" cmd /k "npm run dev -- --host 127.0.0.1"
)

:: Wait and open frontend

timeout /t 5 /nobreak >nul

start "" "http://localhost:3000"

echo.
echo =====================================
echo       FLOODSENSE STARTED
echo =====================================
echo.
echo Frontend: http://localhost:3000
echo Backend:  http://127.0.0.1:8000
echo API Docs: http://127.0.0.1:8000/docs
echo.
echo Keep both terminal windows open.
echo.

pause
