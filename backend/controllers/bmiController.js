const BMI = require('../models/BMI');

const getBMICategory = (bmi) => {
  if (bmi < 18.5) return { category: 'Underweight', color: 'blue' };
  if (bmi < 25) return { category: 'Normal Weight', color: 'green' };
  if (bmi < 30) return { category: 'Overweight', color: 'yellow' };
  return { category: 'Obese', color: 'red' };
};

// @route POST /api/bmi/calculate
exports.calculateBMI = async (req, res) => {
  try {
    const { height, weight, unit } = req.body;

    if (!height || !weight) {
      return res.status(400).json({ message: 'Height and weight are required.' });
    }

    let bmi;
    if (unit === 'imperial') {
      // Height in inches, weight in lbs
      bmi = (weight / (height * height)) * 703;
    } else {
      // Height in cm, weight in kg
      const heightInMeters = height / 100;
      bmi = weight / (heightInMeters * heightInMeters);
    }

    bmi = Math.round(bmi * 10) / 10;
    const { category, color } = getBMICategory(bmi);

    // Save to history
    const record = await BMI.create({
      user: req.userId,
      height,
      weight,
      bmi,
      category,
      unit: unit || 'metric'
    });

    res.json({
      bmi,
      category,
      color,
      record,
      message: `Your BMI is ${bmi} — ${category}`
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// @route GET /api/bmi/history
exports.getBMIHistory = async (req, res) => {
  try {
    const history = await BMI.find({ user: req.userId })
      .sort({ date: -1 })
      .limit(10);

    res.json({ history });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
