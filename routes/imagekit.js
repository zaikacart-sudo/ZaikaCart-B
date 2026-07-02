const express = require('express');
const router = express.Router();
const multer = require('multer');
const ImageKit = require('imagekit');
const { requireAuth } = require('../middleware/auth');

const imagekit = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT
});

// Multer - memory storage (buffer upload)
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files allowed'), false);
  }
});

// GET - ImageKit auth endpoint (for frontend SDK)
router.get('/auth', (req, res) => {
  const authParams = imagekit.getAuthenticationParameters();
  res.json(authParams);
});

// POST - Upload image to ImageKit
router.post('/upload', requireAuth, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No image provided' });

    const fileName = `${Date.now()}-${req.file.originalname.replace(/\s+/g, '_')}`;
    const folder = req.body.folder || '/products';

    const result = await imagekit.upload({
      file: req.file.buffer,
      fileName: fileName,
      folder: folder,
      tags: ['zaikacart', 'product']
    });

    res.json({
      success: true,
      url: result.url,
      fileId: result.fileId,
      name: result.name,
      thumbnail: imagekit.url({
        src: result.url,
        transformation: [{ width: 300, height: 300, cropMode: 'at_max' }]
      })
    });
  } catch (err) {
    console.error('ImageKit upload error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST - Upload multiple images
router.post('/upload-multiple', requireAuth, upload.array('images', 10), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0)
      return res.status(400).json({ success: false, message: 'No images provided' });

    const folder = req.body.folder || '/products';
    const uploadPromises = req.files.map((file) => {
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}-${file.originalname.replace(/\s+/g, '_')}`;
      return imagekit.upload({
        file: file.buffer,
        fileName,
        folder,
        tags: ['zaikacart', 'product']
      });
    });

    const results = await Promise.all(uploadPromises);
    const images = results.map((r) => ({
      url: r.url,
      fileId: r.fileId,
      name: r.name,
      thumbnail: imagekit.url({
        src: r.url,
        transformation: [{ width: 300, height: 300, cropMode: 'at_max' }]
      })
    }));

    res.json({ success: true, images });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE - Delete image from ImageKit
router.delete('/delete/:fileId', requireAuth, async (req, res) => {
  try {
    await imagekit.deleteFile(req.params.fileId);
    res.json({ success: true, message: 'Image deleted from ImageKit' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
