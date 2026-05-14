const express = require('express');
const router = express.Router();
const weightController = require('../controllers/weightController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.get('/', weightController.getWeightHistory);
router.post('/', weightController.logWeight);
router.delete('/:id', weightController.deleteWeight);

module.exports = router;
