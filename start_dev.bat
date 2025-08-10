@echo off
echo 🚀 Starting AI Dev Orchestrator Development Environment...

:: Colors for output (Windows doesn't support colors in batch easily, so we'll use simple text)
echo.
echo [INFO] Checking prerequisites...

:: Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed. Please install Node.js 18+ first.
    pause
    exit /b 1
)

:: Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python is not installed. Please install Python 3.8+ first.
    pause
    exit /b 1
)

:: Check if npm is installed
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] npm is not installed. Please install npm first.
    pause
    exit /b 1
)

echo [SUCCESS] Prerequisites check passed

:: Setup frontend
echo.
echo [INFO] Setting up frontend...
if not exist "node_modules" (
    echo Installing frontend dependencies...
    call npm install
    if %errorlevel% neq 0 (
        echo [ERROR] Failed to install frontend dependencies
        pause
        exit /b 1
    )
) else (
    echo Frontend dependencies already installed
)

:: Setup backend
echo.
echo [INFO] Setting up backend...
cd backend

if not exist "venv" (
    echo Creating Python virtual environment...
    python -m venv venv
    if %errorlevel% neq 0 (
        echo [ERROR] Failed to create virtual environment
        pause
        exit /b 1
    )
)

:: Activate virtual environment
call venv\Scripts\activate.bat

echo Installing backend dependencies...
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install backend dependencies
    pause
    exit /b 1
)

:: Create database directory
if not exist "database" mkdir database

:: Setup environment variables
if not exist ".env" (
    echo Creating .env file from example...
    copy .env.example .env
    echo [WARNING] Please edit backend\.env file with your configuration
    echo [WARNING] Especially set your OPENAI_API_KEY
)

:: Check for admin user
echo.
echo [INFO] Checking for admin user...
python -c "from app.core.database import SessionLocal; from app.models.user import User, UserRole; db = SessionLocal(); admin_exists = db.query(User).filter(User.role == UserRole.ADMIN).first(); db.close(); exit(0 if admin_exists else 1)"

if %errorlevel% neq 0 (
    echo [INFO] No admin user found. Creating one...
    python create_admin.py
)

cd ..

echo.
echo [SUCCESS] Setup complete! Starting development servers...
echo [INFO] Frontend will be available at: http://localhost:3000
echo [INFO] Backend API will be available at: http://localhost:8000
echo [INFO] API Documentation will be available at: http://localhost:8000/docs
echo.
echo [WARNING] Press Ctrl+C to stop both servers
echo.

:: Start backend server
echo [INFO] Starting backend server...
cd backend
start "Backend Server" cmd /k "venv\Scripts\activate.bat && python run.py"
cd ..

:: Wait a moment for backend to start
timeout /t 3 /nobreak >nul

:: Start frontend server
echo [INFO] Starting frontend server...
start "Frontend Server" cmd /k "npm run dev"

echo.
echo [SUCCESS] Both servers are starting...
echo [INFO] Check the opened terminal windows for server logs
echo [INFO] Press any key to exit this setup script
pause >nul