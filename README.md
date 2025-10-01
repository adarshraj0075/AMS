# MERN Agent Management System

A full-stack web application built with MongoDB, Express.js, React.js, and Node.js for managing agents and distributing CSV data among them.

## Features

- **Admin Authentication**: Secure login system with JWT tokens
- **Agent Management**: Create, view, edit, and delete agents
- **CSV Upload & Distribution**: Upload CSV/Excel files and automatically distribute data among 5 agents
- **Responsive UI**: Modern Material-UI interface
- **Data Validation**: Comprehensive validation for file uploads and form inputs

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

## Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd CsTech
```

### 2. Install backend dependencies
```bash
npm install
```

### 3. Install frontend dependencies
```bash
cd frontend
npm install
cd ..
```

### 4. Environment Configuration
Create a `.env` file in the root directory with the following variables:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/agent_management
JWT_SECRET=your_jwt_secret_key_here_change_this_in_production
JWT_EXPIRE=7d
```

### 5. Create Your First Account
The application now includes a signup system! You can:

**Option A: Use the Web Interface (Recommended)**
1. Start the application: `npm run dev`
2. Go to http://localhost:3000
3. Click "Create Account" on the login page
4. Fill in your details and register

**Option B: Initialize Admin User (Legacy)**
```bash
node backend/scripts/initAdmin.js
```

This will create an admin user with:
- Email: `admin@example.com`
- Password: `admin123`

## Running the Application

### Development Mode

1. **Start the backend server:**
```bash
npm run server
```

2. **Start the frontend (in a new terminal):**
```bash
npm run client
```

3. **Or run both simultaneously:**
```bash
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

**First Time Setup:**
1. Go to http://localhost:3000
2. Click "Create Account" to register your first admin user
3. Fill in your details and create your account
4. You'll be automatically logged in and can start using the application

### Production Mode

1. **Build the frontend:**
```bash
npm run build
```

2. **Start the production server:**
```bash
NODE_ENV=production npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Agents
- `GET /api/agents` - Get all agents
- `POST /api/agents` - Create new agent
- `PUT /api/agents/:id` - Update agent
- `DELETE /api/agents/:id` - Delete agent

### Lists
- `GET /api/lists` - Get all distributed lists
- `POST /api/lists/upload` - Upload and distribute CSV file
- `GET /api/lists/agent/:agentId` - Get lists for specific agent
- `DELETE /api/lists/:id` - Delete list

## CSV File Format

The uploaded CSV/Excel files should have the following columns:
- **FirstName** (required): First name of the contact
- **Phone** (required): Phone number
- **Notes** (optional): Additional notes

### Example CSV:
```csv
FirstName,Phone,Notes
John Doe,1234567890,Important client
Jane Smith,0987654321,Follow up needed
```

## Distribution Algorithm

The system distributes items equally among 5 agents:
- If there are 25 items, each agent gets 5 items
- If there are 23 items, 3 agents get 5 items and 2 agents get 4 items
- Remaining items are distributed sequentially

## File Upload Support

- **CSV files** (.csv)
- **Excel files** (.xlsx, .xls)
- **Maximum file size**: 10MB
- **Validation**: Automatic format validation

## Project Structure

```
CsTech/
├── backend/
│   ├── models/          # MongoDB models
│   ├── routes/          # API routes
│   ├── middleware/      # Custom middleware
│   ├── scripts/        # Utility scripts
│   └── server.js       # Express server
├── frontend/
│   ├── public/         # Static files
│   ├── src/
│   │   ├── components/ # React components
│   │   ├── contexts/   # React contexts
│   │   └── App.js      # Main App component
│   └── package.json
├── package.json        # Root package.json
└── README.md
```

## Technologies Used

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **Multer** - File upload handling
- **CSV Parser** - CSV file processing
- **XLSX** - Excel file processing

### Frontend
- **React.js** - UI framework
- **Material-UI** - Component library
- **Axios** - HTTP client
- **React Router** - Client-side routing

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- File type validation
- Input sanitization
- CORS protection

## Error Handling

- Comprehensive error handling on both frontend and backend
- User-friendly error messages
- Validation feedback
- Loading states

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please contact the development team.

---

**Note**: Make sure to change the JWT_SECRET in production and use a strong, unique secret key.
