#!/bin/bash

# CMLRE Platform Setup Script
# This script sets up the development environment for the CMLRE Platform

set -e

echo "🚀 Setting up CMLRE Platform..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is installed
check_docker() {
    print_status "Checking Docker installation..."
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi
    
    print_success "Docker and Docker Compose are installed"
}

# Check if Node.js is installed
check_nodejs() {
    print_status "Checking Node.js installation..."
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed. Please install Node.js 18+ first."
        exit 1
    fi
    
    NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        print_error "Node.js version 18+ is required. Current version: $(node --version)"
        exit 1
    fi
    
    print_success "Node.js $(node --version) is installed"
}

# Check if Python is installed
check_python() {
    print_status "Checking Python installation..."
    if ! command -v python3 &> /dev/null; then
        print_error "Python 3 is not installed. Please install Python 3.9+ first."
        exit 1
    fi
    
    PYTHON_VERSION=$(python3 --version | cut -d' ' -f2 | cut -d'.' -f1,2)
    print_success "Python $PYTHON_VERSION is installed"
}

# Create environment file
setup_environment() {
    print_status "Setting up environment configuration..."
    
    if [ ! -f .env ]; then
        if [ -f env.example ]; then
            cp env.example .env
            print_success "Created .env file from env.example"
            print_warning "Please update the .env file with your actual configuration values"
        else
            print_error "env.example file not found"
            exit 1
        fi
    else
        print_warning ".env file already exists, skipping creation"
    fi
}

# Install backend dependencies
install_backend_deps() {
    print_status "Installing backend dependencies..."
    cd backend
    npm install
    cd ..
    print_success "Backend dependencies installed"
}

# Install frontend dependencies
install_frontend_deps() {
    print_status "Installing frontend dependencies..."
    cd frontend
    npm install
    cd ..
    print_success "Frontend dependencies installed"
}

# Install ML services dependencies
install_ml_deps() {
    print_status "Installing ML services dependencies..."
    cd ml-services
    python3 -m venv venv
    source venv/bin/activate
    pip install --upgrade pip
    pip install -r requirements.txt
    deactivate
    cd ..
    print_success "ML services dependencies installed"
}

# Setup database
setup_database() {
    print_status "Setting up databases..."
    
    # Start databases with Docker Compose
    docker-compose up -d postgres mongodb redis
    
    # Wait for databases to be ready
    print_status "Waiting for databases to be ready..."
    sleep 10
    
    # Run database migrations
    cd backend
    npm run migrate
    npm run seed
    cd ..
    
    print_success "Database setup completed"
}

# Build Docker images
build_images() {
    print_status "Building Docker images..."
    docker-compose build
    print_success "Docker images built successfully"
}

# Start services
start_services() {
    print_status "Starting all services..."
    docker-compose up -d
    print_success "All services started"
}

# Wait for services to be ready
wait_for_services() {
    print_status "Waiting for services to be ready..."
    
    # Wait for backend
    print_status "Waiting for backend service..."
    timeout 60 bash -c 'until curl -f http://localhost:5000/health; do sleep 2; done'
    
    # Wait for ML services
    print_status "Waiting for ML services..."
    timeout 60 bash -c 'until curl -f http://localhost:8000/health; do sleep 2; done'
    
    # Wait for frontend
    print_status "Waiting for frontend service..."
    timeout 60 bash -c 'until curl -f http://localhost:3000/health; do sleep 2; done'
    
    print_success "All services are ready"
}

# Display service URLs
show_urls() {
    echo ""
    echo "🎉 CMLRE Platform is now running!"
    echo ""
    echo "Service URLs:"
    echo "  Frontend:     http://localhost:3000"
    echo "  Backend API:  http://localhost:5000"
    echo "  ML Services:  http://localhost:8000"
    echo "  API Docs:     http://localhost:5000/api-docs"
    echo ""
    echo "Demo Accounts:"
    echo "  Admin:        admin@cmlre.org / admin123"
    echo "  Scientist:    scientist@cmlre.org / admin123"
    echo "  Public:       public@cmlre.org / admin123"
    echo ""
    echo "To stop the services, run: docker-compose down"
    echo "To view logs, run: docker-compose logs -f"
}

# Main setup function
main() {
    echo "Starting CMLRE Platform setup..."
    echo ""
    
    check_docker
    check_nodejs
    check_python
    setup_environment
    install_backend_deps
    install_frontend_deps
    install_ml_deps
    setup_database
    build_images
    start_services
    wait_for_services
    show_urls
}

# Run main function
main "$@"
