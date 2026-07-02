const mongoose = require('mongoose');

const bannerSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  imageUrl: { type: String, required: true },
  fileId: { type: String, required: true },
  link: { type: String, default: '' },
  active: { type: Boolean, default: true },
  type: { type: String, enum: ['hero', 'process'], default: 'hero' }
}, { timestamps: true });

module.exports = mongoose.model('Banner', bannerSchema);
