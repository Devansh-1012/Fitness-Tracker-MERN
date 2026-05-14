const mongoose = require('mongoose');

const weightSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  weight: {
    type: Number,
    required: [true, 'Weight is required'],
    min: [20, 'Weight seems too low'],
    max: [500, 'Weight seems too high']
  },
  unit: {
    type: String,
    enum: ['kg', 'lbs'],
    default: 'kg'
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  notes: {
    type: String,
    maxlength: 200,
    default: ''
  }
}, { timestamps: true });

module.exports = mongoose.model('Weight', weightSchema);
