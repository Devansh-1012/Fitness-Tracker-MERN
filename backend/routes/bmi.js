const express = require('express');
const router = express.Router();
const bmiController = require('../controllers/bmiController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.post('/calculate', bmiController.calculateBMI);
router.get('/history', bmiController.getBMIHistory);

module.exports = router;
