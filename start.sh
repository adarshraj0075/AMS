#!/bin/bash

echo "Starting MERN Agent Management System..."

# Check if MongoDB is running
if ! pgrep -x "mongod" > /dev/null; then
    echo "MongoDB is not running. Please start MongoDB first."
    echo "On macOS: brew services start mongodb-community"
    echo "On Ubuntu: sudo systemctl start mongod"
    exit 1
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "Installing backend dependencies..."
    npm install
fi

if [ ! -d "frontend/node_modules" ]; then
    echo "Installing frontend dependencies..."
    cd frontend && npm install && cd ..
fi

# Initialize admin user
echo "Initializing admin user..."
node backend/scripts/initAdmin.js

# Start the application
echo "Starting the application..."
npm run dev
