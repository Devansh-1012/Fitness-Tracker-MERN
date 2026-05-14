const Water = require('../models/Water');
const User = require('../models/User');

// Helper: get today's date string
const getTodayString = () => new Date().toISOString().split('T')[0];

// @route GET /api/water/today
exports.getTodayWater = async (req, res) => {
  try {
    const today = getTodayString();
    const user = await User.findById(req.userId);
    let record = await Water.findOne({ user: req.userId, date: today });

    if (!record) {
      record = await Water.create({
        user: req.userId,
        date: today,
        consumed: 0,
        goal: user.dailyWaterGoal || 8
      });
    }

    res.json({ water: record });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// @route POST /api/water/add
exports.addWater = async (req, res) => {
  try {
    const { glasses, date } = req.body;
    const targetDate = date || getTodayString();
    const user = await User.findById(req.userId);

    let record = await Water.findOne({ user: req.userId, date: targetDate });

    if (!record) {
      record = await Water.create({
        user: req.userId,
        date: targetDate,
        consumed: glasses,
        goal: user.dailyWaterGoal || 8
      });
    } else {
      record.consumed = Math.max(0, record.consumed + glasses);
      await record.save();
    }

    res.json({ message: 'Water intake updated!', water: record });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// @route PUT /api/water/goal
exports.updateGoal = async (req, res) => {
  try {
    const { goal } = req.body;
    if (!goal || goal < 1) {
      return res.status(400).json({ message: 'Goal must be at least 1 glass.' });
    }

    await User.findByIdAndUpdate(req.userId, { dailyWaterGoal: goal });

    const today = getTodayString();
    await Water.findOneAndUpdate(
      { user: req.userId, date: today },
      { goal },
      { new: true, upsert: true }
    );

    res.json({ message: 'Daily water goal updated!' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// @route GET /api/water/history
exports.getHistory = async (req, res) => {
  try {
    const records = await Water.find({ user: req.userId })
      .sort({ date: -1 })
      .limit(7);

    res.json({ history: records });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
