const express = require('express');
const router = express.Router();
const waterController = require('../controllers/waterController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.get('/today', waterController.getTodayWater);
router.post('/add', waterController.addWater);
router.put('/goal', waterController.updateGoal);
router.get('/history', waterController.getHistory);

module.exports = router;
