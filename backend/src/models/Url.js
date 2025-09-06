const mongoose = require('mongoose');
const clickSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  referrer: String,
  location: String
}, { _id: false });

const UrlSchema = new mongoose.Schema({
  originalUrl: { type: String, required: true },
  shortcode: { type: String, required: true, unique: true },
  expiry: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
  clicks: { type: [clickSchema], default: [] },
  totalClicks: { type: Number, default: 0 }
});

module.exports = mongoose.model('Url', UrlSchema);
