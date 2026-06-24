// ============================================
// routes/interviewRoutes.js
// ============================================

const express = require('express');
const router = express.Router();
const {
  startInterview, submitAnswer, completeInterview,
  getHistory, getInterview, getStats, getLeaderboard
} = require('../controllers/interviewController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect); // All interview routes are protected

router.post('/start', startInterview);
router.post('/:id/answer', submitAnswer);
router.post('/:id/complete', completeInterview);
router.get('/history', getHistory);
router.get('/stats', getStats);
router.get('/leaderboard', getLeaderboard);
router.get('/:id', getInterview);

module.exports = router;