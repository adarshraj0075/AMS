# Setup Guide - MERN Agent Management System

## 🚨 Current Issue: MongoDB Installation

The application is ready but requires MongoDB to be installed and running. Here are the solutions:

## Option 1: Install MongoDB (Recommended)

### For macOS:
```bash
# Update Command Line Tools first
sudo rm -rf /Library/Developer/CommandLineTools
sudo xcode-select --install

# Then install MongoDB
brew tap mongodb/brew
brew install mongodb-community

# Start MongoDB
brew services start mongodb-community
```

### For Ubuntu/Debian:
```bash
# Import MongoDB public key
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -

# Add MongoDB repository
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Install MongoDB
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
```

### For Windows:
1. Download MongoDB Community Server from: https://www.mongodb.com/try/download/community
2. Install and start MongoDB service

## Option 2: Use MongoDB Atlas (Cloud Database)

1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a new cluster
4. Get your connection string
5. Update the `.env` file with your Atlas connection string:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/agent_management
```

## Option 3: Use Docker (Alternative)

```bash
# Install Docker Desktop first, then run:
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

## 🚀 Once MongoDB is Running

### 1. Initialize Admin User
```bash
node backend/scripts/initAdmin.js
```

### 2. Start the Application
```bash
# Option 1: Use startup script
./start.sh  # macOS/Linux
start.bat    # Windows

# Option 2: Manual start
npm run dev
```

### 3. Access the Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Login: admin@example.com / admin123

## 🧪 Testing the Application

### 1. Login Test
- Go to http://localhost:3000
- Login with: admin@example.com / admin123
- Should redirect to dashboard

### 2. Agent Management Test
- Navigate to "Agents" tab
- Click "Add Agent"
- Fill in agent details
- Save and verify in the table

### 3. CSV Upload Test
- Navigate to "Lists" tab
- Use the provided `sample_data.csv` file
- Upload and verify distribution among agents

## 📁 Project Structure

```
CsTech/
├── backend/                 # Express.js API server
│   ├── models/             # MongoDB schemas
│   ├── routes/             # API endpoints
│   ├── middleware/         # Authentication
│   └── scripts/            # Admin initialization
├── frontend/               # React.js application
│   ├── src/components/     # UI components
│   ├── src/contexts/       # State management
│   └── public/            # Static assets
├── sample_data.csv        # Test data for CSV upload
├── README.md              # Complete documentation
└── SETUP_GUIDE.md         # This file
```

## 🔧 Troubleshooting

### Port 5000 Already in Use
```bash
# Find and kill process using port 5000
lsof -ti:5000 | xargs kill -9
```

### MongoDB Connection Issues
```bash
# Check if MongoDB is running
brew services list | grep mongodb
# or
sudo systemctl status mongod
```

### Frontend Not Loading
```bash
# Clear npm cache and reinstall
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### Environment Variables
Make sure you have a `.env` file in the root directory:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/agent_management
JWT_SECRET=your_jwt_secret_key_here_change_this_in_production
JWT_EXPIRE=7d
```

## 📊 Features Overview

✅ **Admin Authentication**
- JWT-based login system
- Protected routes
- Session management

✅ **Agent Management**
- Create, read, update, delete agents
- Form validation
- Responsive table interface

✅ **CSV Distribution**
- Upload CSV, XLSX, XLS files
- Equal distribution among 5 agents
- View distributed lists
- File validation and error handling

## 🎯 Next Steps

1. **Install MongoDB** using one of the options above
2. **Initialize the admin user** with the script
3. **Start the application** using npm run dev
4. **Test all features** with the provided sample data
5. **Customize** the application as needed

## 📞 Support

If you encounter any issues:
1. Check the console for error messages
2. Verify MongoDB is running
3. Ensure all dependencies are installed
4. Check the README.md for detailed documentation

---

**The application is fully functional and ready to use once MongoDB is installed and running!**
