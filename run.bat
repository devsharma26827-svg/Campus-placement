@echo off
echo ========================================================
echo   AI-Based Campus Placement Portal - Startup Script
echo ========================================================
echo.

:: Check if backend node_modules exist, if not install
echo [1/3] Checking backend dependencies...
cd backend
IF NOT EXIST "node_modules\" (
    echo Installing backend dependencies...
    call npm install
)

:: Check if frontend node_modules exist, if not install
cd ../frontend
echo [2/3] Checking frontend dependencies...
IF NOT EXIST "node_modules\" (
    echo Installing frontend dependencies...
    call npm install
)
cd ..

echo [3/3] Starting servers...
echo.
echo Starting Backend server on a new window...
cd backend
start "Campus Placement - Backend" cmd /k "node server.js"

cd ../frontend
echo Starting Frontend React app on a new window...
start "Campus Placement - Frontend" cmd /k "npm run dev"

echo.
echo ========================================================
echo Servers are running! 
echo Make sure you have created the PostgreSQL database and 
echo added your OPENAI_API_KEY to backend/.env
echo ========================================================
pause