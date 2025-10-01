const express = require('express');
const multer = require('multer');
const csv = require('csv-parser');
const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');
const Agent = require('../models/Agent');
const List = require('../models/List');
const auth = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['.csv', '.xlsx', '.xls'];
  const fileExt = path.extname(file.originalname).toLowerCase();
  
  if (allowedTypes.includes(fileExt)) {
    cb(null, true);
  } else {
    cb(new Error('Only CSV, XLSX, and XLS files are allowed'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// Helper function to parse CSV
const parseCSV = (filePath) => {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => resolve(results))
      .on('error', reject);
  });
};

// Helper function to parse Excel
const parseExcel = (filePath) => {
  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  return XLSX.utils.sheet_to_json(worksheet);
};

// Helper function to distribute items among agents
const distributeItems = (items, agents) => {
  const distribution = {};
  const itemsPerAgent = Math.floor(items.length / agents.length);
  const remainingItems = items.length % agents.length;

  let currentIndex = 0;

  agents.forEach((agent, index) => {
    const itemsForThisAgent = itemsPerAgent + (index < remainingItems ? 1 : 0);
    distribution[agent._id] = {
      agentId: agent._id,
      agentName: agent.name,
      items: items.slice(currentIndex, currentIndex + itemsForThisAgent),
      totalItems: itemsForThisAgent
    };
    currentIndex += itemsForThisAgent;
  });

  return distribution;
};

// @route   POST /api/lists/upload
// @desc    Upload and distribute CSV/Excel file
// @access  Private
router.post('/upload', [auth, upload.single('file')], async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Get all active agents
    const agents = await Agent.find({ isActive: true });
    
    if (agents.length === 0) {
      return res.status(400).json({ message: 'No active agents found. Please add agents first.' });
    }

    // Parse the uploaded file
    let items = [];
    const filePath = req.file.path;
    const fileExt = path.extname(req.file.originalname).toLowerCase();

    try {
      if (fileExt === '.csv') {
        items = await parseCSV(filePath);
      } else if (fileExt === '.xlsx' || fileExt === '.xls') {
        items = await parseExcel(filePath);
      }

      // Validate the data structure
      const requiredFields = ['FirstName', 'Phone', 'Notes'];
      const missingFields = requiredFields.filter(field => 
        !items[0] || !items[0].hasOwnProperty(field)
      );

      if (missingFields.length > 0) {
        return res.status(400).json({ 
          message: `Missing required fields: ${missingFields.join(', ')}` 
        });
      }

      // Clean and format the data
      const cleanedItems = items.map(item => ({
        firstName: (item.FirstName || '').toString().trim(),
        phone: (item.Phone || '').toString().trim(),
        notes: (item.Notes || '').toString().trim()
      })).filter(item => item.firstName && item.phone); // Filter out empty rows

      if (cleanedItems.length === 0) {
        return res.status(400).json({ message: 'No valid data found in the file' });
      }

      // Distribute items among agents
      const distribution = distributeItems(cleanedItems, agents);

      // Save distributed lists to database
      const savedLists = [];
      for (const [agentId, data] of Object.entries(distribution)) {
        const list = new List({
          agentId: data.agentId,
          agentName: data.agentName,
          items: data.items,
          totalItems: data.totalItems
        });
        await list.save();
        savedLists.push(list);
      }

      // Clean up uploaded file
      fs.unlinkSync(filePath);

      res.json({
        message: 'File uploaded and distributed successfully',
        totalItems: cleanedItems.length,
        distribution: savedLists.map(list => ({
          agentId: list.agentId,
          agentName: list.agentName,
          totalItems: list.totalItems
        }))
      });

    } catch (parseError) {
      // Clean up uploaded file on error
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      throw parseError;
    }

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'Error processing file: ' + error.message });
  }
});

// @route   GET /api/lists
// @desc    Get all distributed lists
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const lists = await List.find().sort({ createdAt: -1 });
    res.json(lists);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/lists/agent/:agentId
// @desc    Get lists for a specific agent
// @access  Private
router.get('/agent/:agentId', auth, async (req, res) => {
  try {
    const lists = await List.find({ agentId: req.params.agentId }).sort({ createdAt: -1 });
    res.json(lists);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/lists/:id
// @desc    Delete a list
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const list = await List.findById(req.params.id);

    if (!list) {
      return res.status(404).json({ message: 'List not found' });
    }

    await List.findByIdAndDelete(req.params.id);
    res.json({ message: 'List deleted successfully' });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
