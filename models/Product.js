const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  name: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  date: { type: Date, default: Date.now }
});

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, unique: true },
  description: { type: String, required: true },
  ingredients: { type: String, default: '' },
  storageInstructions: { type: String, default: '' },
  category: {
    type: String,
    enum: ['Mango Leather', 'Dried Mango', 'Aam Papad', 'Odisha Special', 'Traditional Food'],
    default: 'Mango Leather'
  },
  mrp: { type: Number, required: true },
  price: { type: Number, required: true },
  weight: { type: String, default: '250g' },
  stock: { type: Number, default: 100 },
  images: [
    {
      url: { type: String },        // ImageKit full URL
      fileId: { type: String },     // ImageKit file ID (for deletion)
      thumbnail: { type: String }   // ImageKit thumbnail URL
    }
  ],
  features: [{ type: String }],
  isBestSeller: { type: Boolean, default: false },
  isFeatured: { type: Boolean, default: false },
  ratings: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  reviews: [reviewSchema]
}, { timestamps: true });

// Auto-generate slug from name
productSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }
  // Calculate average rating
  if (this.reviews.length > 0) {
    this.ratings = this.reviews.reduce((acc, r) => acc + r.rating, 0) / this.reviews.length;
    this.numReviews = this.reviews.length;
  }
  next();
});

module.exports = mongoose.model('Product', productSchema);
