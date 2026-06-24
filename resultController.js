// ============================================
// controllers/resultController.js
// ============================================

const Result = require('../models/Result');
const Interview = require('../models/Interview');
const { getGrade, getPercentile } = require('../utils/scoreCalculator');

// @desc    Get result for an interview
// @route   GET /api/results/:interviewId
// @access  Private
const getResult = async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.interviewId);

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found' });
    }

    if (interview.userId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    const grade = getGrade(interview.scores?.overall || 0);
    const percentile = getPercentile(interview.scores?.overall || 0);

    res.status(200).json({
      success: true,
      result: {
        interviewId: interview._id,
        interviewType: interview.interviewType,
        role: interview.role,
        difficulty: interview.difficulty,
        scores: interview.scores,
        grade,
        percentile,
        overallFeedback: interview.overallFeedback,
        questionAnswers: interview.questionAnswers,
        duration: interview.duration,
        completedAt: interview.completedAt,
        totalQuestions: interview.totalQuestions,
        answeredQuestions: interview.answeredQuestions
      }
    });
  } catch (error) {
    console.error('Get result error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get all results for user
// @route   GET /api/results
// @access  Private
const getUserResults = async (req, res) => {
  try {
    const interviews = await Interview.find({
      userId: req.user.id,
      status: 'completed'
    }).sort({ createdAt: -1 }).select('interviewType role scores completedAt difficulty');

    res.status(200).json({ success: true, results: interviews });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getResult, getUserResults };