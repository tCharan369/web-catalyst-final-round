const express = require('express');
const multer = require('multer');
const path = require('path');
const Resource = require('../models/Resource');

const router = express.Router();

// Multer storage config
const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// Upload route (teachers only)
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    const resource = new Resource({
      title: req.body.title,
      description: req.body.description,
      fileUrl: `/uploads/${req.file.filename}`,
      uploadedBy: req.body.uploadedBy || "Teacher"
    });

    await resource.save();
    res.json({ message: 'Resource uploaded successfully', resource });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all resources (students + teachers can view)
router.get('/', async (req, res) => {
  const resources = await Resource.find().sort({ uploadedAt: -1 });
  res.json(resources);
});

module.exports = router;
