#!/bin/bash

# AI Dev Orchestrator Development Server Startup Script

echo "🚀 Starting AI Dev Orchestrator Development Environment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
echo -e "${BLUE}Checking prerequisites...${NC}"

if ! command_exists node; then
    echo -e "${RED}❌ Node.js is not installed. Please install Node.js 18+ first.${NC}"
    exit 1
fi

if ! command_exists python3; then
    echo -e "${RED}❌ Python 3 is not installed. Please install Python 3.8+ first.${NC}"
    exit 1
fi

if ! command_exists npm; then
    echo -e "${RED}❌ npm is not installed. Please install npm first.${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Prerequisites check passed${NC}"

# Setup frontend
echo -e "${BLUE}Setting up frontend...${NC}"
if [ ! -d "node_modules" ]; then
    echo "Installing frontend dependencies..."
    npm install
    if [ $? -ne 0 ]; then
        echo -e "${RED}❌ Failed to install frontend dependencies${NC}"
        exit 1
    fi
else
    echo "Frontend dependencies already installed"
fi

# Setup backend
echo -e "${BLUE}Setting up backend...${NC}"
cd backend

if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
    if [ $? -ne 0 ]; then
        echo -e "${RED}❌ Failed to create virtual environment${NC}"
        exit 1
    fi
fi

# Activate virtual environment
source venv/bin/activate

if [ ! -f "venv/pyvenv.cfg" ] || [ ! -f "venv/bin/pip" ]; then
    echo -e "${RED}❌ Virtual environment activation failed${NC}"
    exit 1
fi

echo "Installing backend dependencies..."
pip install -r requirements.txt
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Failed to install backend dependencies${NC}"
    exit 1
fi

# Create database directory
mkdir -p database

# Setup environment variables
if [ ! -f ".env" ]; then
    echo "Creating .env file from example..."
    cp .env.example .env
    echo -e "${YELLOW}⚠️  Please edit backend/.env file with your configuration${NC}"
    echo -e "${YELLOW}   Especially set your OPENAI_API_KEY${NC}"
fi

# Create admin user if needed
echo -e "${BLUE}Checking for admin user...${NC}"
python3 -c "
from app.core.database import SessionLocal
from app.models.user import User, UserRole
db = SessionLocal()
admin_exists = db.query(User).filter(User.role == UserRole.ADMIN).first()
db.close()
if not admin_exists:
    print('No admin user found. Please create one:')
    exit(1)
else:
    print('Admin user exists')
    exit(0)
"

if [ $? -ne 0 ]; then
    echo -e "${YELLOW}Creating admin user...${NC}"
    python3 create_admin.py
fi

cd ..

# Start servers
echo -e "${GREEN}🎉 Setup complete! Starting development servers...${NC}"
echo -e "${BLUE}Frontend will be available at: http://localhost:3000${NC}"
echo -e "${BLUE}Backend API will be available at: http://localhost:8000${NC}"
echo -e "${BLUE}API Documentation will be available at: http://localhost:8000/docs${NC}"
echo ""
echo -e "${YELLOW}Press Ctrl+C to stop both servers${NC}"
echo ""

# Function to cleanup background processes
cleanup() {
    echo -e "\n${YELLOW}Shutting down servers...${NC}"
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    wait $BACKEND_PID $FRONTEND_PID 2>/dev/null
    echo -e "${GREEN}✅ Servers stopped${NC}"
    exit 0
}

# Set trap to cleanup on script exit
trap cleanup SIGINT SIGTERM

# Start backend server in background
echo -e "${BLUE}Starting backend server...${NC}"
cd backend
source venv/bin/activate
python3 run.py &
BACKEND_PID=$!
cd ..

# Wait a moment for backend to start
sleep 3

# Start frontend server in background
echo -e "${BLUE}Starting frontend server...${NC}"
npm run dev &
FRONTEND_PID=$!

# Wait for both processes
wait $BACKEND_PID $FRONTEND_PID