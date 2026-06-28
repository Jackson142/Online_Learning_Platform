@echo off
echo ============================================
echo  LearnFlow Setup Script (Windows)
echo ============================================

echo.
echo [1/3] Checking Java version...
java -version 2>&1 | findstr /i "version"
if errorlevel 1 (
    echo ERROR: Java not found. Install Java 17+ from https://adoptium.net/
    pause
    exit /b 1
)

echo.
echo [2/3] Building backend...
cd backend
call mvn clean package -DskipTests
if errorlevel 1 (
    echo ERROR: Maven build failed. Make sure Maven is installed and MySQL is running.
    pause
    exit /b 1
)
echo Backend built successfully!

echo.
echo [3/3] Installing frontend dependencies...
cd ..\frontend
call npm install
if errorlevel 1 (
    echo Retrying with --legacy-peer-deps...
    call npm install --legacy-peer-deps
)
echo Frontend ready!

echo.
echo ============================================
echo  Setup Complete!
echo ============================================
echo.
echo To start the application:
echo.
echo  Terminal 1 (Backend):
echo    cd backend
echo    mvn spring-boot:run
echo.
echo  Terminal 2 (Frontend):
echo    cd frontend
echo    npm start
echo.
echo  Then open: http://localhost:3000
echo ============================================
pause
