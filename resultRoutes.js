// ============================================
// routes/resultRoutes.js
// ============================================

const express = require('express');
const router = express.Router();
const { getResult, getUserResults } = require('../controllers/resultController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getUserResults);
router.get('/:interviewId', getResult);

module.exports = router;