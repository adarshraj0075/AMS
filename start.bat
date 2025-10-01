@echo off
echo Starting MERN Agent Management System...

REM Check if MongoDB is running
tasklist /FI "IMAGENAME eq mongod.exe" 2>NUL | find /I /N "mongod.exe">NUL
if "%ERRORLEVEL%"=="1" (
    echo MongoDB is not running. Please start MongoDB first.
    echo Download and install MongoDB from https://www.mongodb.com/try/download/community
    pause
    exit /b 1
)

REM Install dependencies if node_modules doesn't exist
if not exist "node_modules" (
    echo Installing backend dependencies...
    npm install
)

if not exist "frontend\node_modules" (
    echo Installing frontend dependencies...
    cd frontend
    npm install
    cd ..
)

REM Initialize admin user
echo Initializing admin user...
node backend/scripts/initAdmin.js

REM Start the application
echo Starting the application...
npm run dev
