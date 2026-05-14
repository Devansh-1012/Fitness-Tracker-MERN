const Workout = require('../models/Workout');

// @route GET /api/workouts
exports.getWorkouts = async (req, res) => {
  try {
    const { category, limit = 20, page = 1 } = req.query;
    const filter = { user: req.userId };
    if (category) filter.category = category;

    const workouts = await Workout.find(filter)
      .sort({ date: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Workout.countDocuments(filter);

    res.json({ workouts, total, page: Number(page) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// @route GET /api/workouts/stats
exports.getStats = async (req, res) => {
  try {
    const userId = req.userId;

    const totalWorkouts = await Workout.countDocuments({ user: userId });
    const totalCalories = await Workout.aggregate([
      { $match: { user: userId } },
      { $group: { _id: null, total: { $sum: '$caloriesBurned' } } }
    ]);

    // Last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const weeklyWorkouts = await Workout.countDocuments({
      user: userId,
      date: { $gte: sevenDaysAgo }
    });

    // Category breakdown
    const categoryBreakdown = await Workout.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$category', count: { $sum: 1 }, calories: { $sum: '$caloriesBurned' } } },
      { $sort: { count: -1 } }
    ]);

    // Recent workouts (last 5)
    const recentWorkouts = await Workout.find({ user: userId })
      .sort({ date: -1 })
      .limit(5);

    res.json({
      totalWorkouts,
      totalCalories: totalCalories[0]?.total || 0,
      weeklyWorkouts,
      categoryBreakdown,
      recentWorkouts
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// @route POST /api/workouts
exports.createWorkout = async (req, res) => {
  try {
    const { exerciseName, category, duration, caloriesBurned, sets, reps, notes, date } = req.body;

    if (!exerciseName || !category || !duration || caloriesBurned === undefined) {
      return res.status(400).json({ message: 'Exercise name, category, duration, and calories are required.' });
    }

    const workout = await Workout.create({
      user: req.userId,
      exerciseName,
      category,
      duration,
      caloriesBurned,
      sets,
      reps,
      notes,
      date: date || new Date()
    });

    res.status(201).json({ message: 'Workout logged successfully!', workout });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// @route PUT /api/workouts/:id
exports.updateWorkout = async (req, res) => {
  try {
    const workout = await Workout.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      req.body,
      { new: true, runValidators: true }
    );

    if (!workout) {
      return res.status(404).json({ message: 'Workout not found.' });
    }

    res.json({ message: 'Workout updated!', workout });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// @route DELETE /api/workouts/:id
exports.deleteWorkout = async (req, res) => {
  try {
    const workout = await Workout.findOneAndDelete({ _id: req.params.id, user: req.userId });

    if (!workout) {
      return res.status(404).json({ message: 'Workout not found.' });
    }

    res.json({ message: 'Workout deleted successfully!' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
