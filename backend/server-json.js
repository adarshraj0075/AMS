const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// JSON file database
const DB_FILE = path.join(__dirname, 'data.json');

// Initialize database
const initDB = () => {
  if (!fs.existsSync(DB_FILE)) {
    const data = {
      users: [],
      agents: [],
      lists: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  }
};

// Read database
const readDB = () => {
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
};

// Write database
const writeDB = (data) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
};

// Initialize database on startup
initDB();

// Create default admin user
const createDefaultAdmin = async () => {
  const db = readDB();
  const existingAdmin = db.users.find(user => user.email === 'admin@example.com');
  
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const admin = {
      id: Date.now().toString(),
      email: 'admin@example.com',
      password: hashedPassword,
      role: 'admin',
      createdAt: new Date().toISOString()
    };
    db.users.push(admin);
    writeDB(db);
    console.log('Default admin user created: admin@example.com / admin123');
  }
};

// Auth middleware
const auth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ message: 'No token, authorization denied' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
    req.user = decoded.user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

// Routes

// Auth routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const db = readDB();
    
    // Check if user already exists
    const existingUser = db.users.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = {
      id: Date.now().toString(),
      name,
      email,
      password: hashedPassword,
      role: 'admin',
      createdAt: new Date().toISOString()
    };

    db.users.push(user);
    writeDB(db);

    const payload = {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET || 'fallback-secret', { expiresIn: '7d' });
    
    res.status(201).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const db = readDB();
    const user = db.users.find(u => u.email === email);
    
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const payload = {
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      }
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET || 'fallback-secret', { expiresIn: '7d' });
    
    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/auth/me', auth, (req, res) => {
  res.json(req.user);
});

// Agent routes
app.get('/api/agents', auth, (req, res) => {
  const db = readDB();
  const agents = db.agents.map(agent => {
    const { password, ...agentWithoutPassword } = agent;
    return agentWithoutPassword;
  });
  res.json(agents);
});

app.post('/api/agents', auth, async (req, res) => {
  try {
    const { name, email, mobileNumber, password } = req.body;
    const db = readDB();
    
    const existingAgent = db.agents.find(agent => agent.email === email);
    if (existingAgent) {
      return res.status(400).json({ message: 'Agent with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const agent = {
      id: Date.now().toString(),
      name,
      email,
      mobileNumber,
      password: hashedPassword,
      isActive: true,
      createdAt: new Date().toISOString()
    };

    db.agents.push(agent);
    writeDB(db);

    const { password: _, ...agentResponse } = agent;
    res.status(201).json(agentResponse);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.put('/api/agents/:id', auth, async (req, res) => {
  try {
    const { name, email, mobileNumber, password } = req.body;
    const db = readDB();
    const agentIndex = db.agents.findIndex(agent => agent.id === req.params.id);
    
    if (agentIndex === -1) {
      return res.status(404).json({ message: 'Agent not found' });
    }

    if (name) db.agents[agentIndex].name = name;
    if (email) db.agents[agentIndex].email = email;
    if (mobileNumber) db.agents[agentIndex].mobileNumber = mobileNumber;
    if (password) {
      db.agents[agentIndex].password = await bcrypt.hash(password, 10);
    }

    writeDB(db);
    const { password: _, ...agentResponse } = db.agents[agentIndex];
    res.json(agentResponse);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.delete('/api/agents/:id', auth, (req, res) => {
  try {
    const db = readDB();
    const agentIndex = db.agents.findIndex(agent => agent.id === req.params.id);
    
    if (agentIndex === -1) {
      return res.status(404).json({ message: 'Agent not found' });
    }

    db.agents.splice(agentIndex, 1);
    writeDB(db);
    res.json({ message: 'Agent deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// List routes
app.get('/api/lists', auth, (req, res) => {
  const db = readDB();
  res.json(db.lists);
});

app.post('/api/lists/upload', auth, (req, res) => {
  // Mock upload response for demonstration
  res.json({
    message: 'File upload functionality requires MongoDB for full implementation',
    note: 'This is a JSON-based demo server. For full functionality, please install MongoDB.'
  });
});

// Initialize admin user on startup
createDefaultAdmin();

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`JSON-based demo server running on port ${PORT}`);
  console.log('Note: This is a simplified version for demonstration');
  console.log('For full functionality, install MongoDB and use the main server.js');
});
