const express = require('express');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test route
app.get('/api/test', (req, res) => {
  res.json({ message: 'Server is running!' });
});

// Mock routes for testing
app.get('/api/agents', (req, res) => {
  res.json([]);
});

app.get('/api/lists', (req, res) => {
  res.json([]);
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (email === 'admin@example.com' && password === 'admin123') {
    res.json({
      token: 'mock-jwt-token',
      user: {
        id: '1',
        email: 'admin@example.com',
        role: 'admin'
      }
    });
  } else {
    res.status(400).json({ message: 'Invalid credentials' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Test server running on port ${PORT}`);
  console.log('This is a mock server for testing without MongoDB');
});
