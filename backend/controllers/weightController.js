const Weight = require('../models/Weight');

// @route GET /api/weight
exports.getWeightHistory = async (req, res) => {
  try {
    const weights = await Weight.find({ user: req.userId })
      .sort({ date: -1 })
      .limit(30);

    res.json({ weights });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// @route POST /api/weight
exports.logWeight = async (req, res) => {
  try {
    const { weight, unit, date, notes } = req.body;

    if (!weight) {
      return res.status(400).json({ message: 'Weight is required.' });
    }

    const entry = await Weight.create({
      user: req.userId,
      weight,
      unit: unit || 'kg',
      date: date || new Date(),
      notes
    });

    res.status(201).json({ message: 'Weight logged!', entry });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// @route DELETE /api/weight/:id
exports.deleteWeight = async (req, res) => {
  try {
    const entry = await Weight.findOneAndDelete({ _id: req.params.id, user: req.userId });

    if (!entry) {
      return res.status(404).json({ message: 'Entry not found.' });
    }

    res.json({ message: 'Weight entry deleted!' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
