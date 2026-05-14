const mongoose = require('mongoose');

const waterSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: String, // YYYY-MM-DD format
    required: true
  },
  consumed: {
    type: Number,
    default: 0,
    min: 0
  },
  goal: {
    type: Number,
    default: 8
  }
}, { timestamps: true });

// Compound index for efficient queries
waterSchema.index({ user: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Water', waterSchema);
