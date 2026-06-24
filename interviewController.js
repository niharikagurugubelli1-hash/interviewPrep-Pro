// ============================================
// controllers/interviewController.js
// ============================================

const mongoose = require('mongoose');
const Interview = require('../models/Interview');
const User = require('../models/User');
const { generateQuestions, evaluateAnswer, generateOverallFeedback } = require('../utils/feedbackEngine');
const { calculateScores, getGrade, getPercentile } = require('../utils/scoreCalculator');

// @desc    Start new interview
// @route   POST /api/interviews/start
// @access  Private
const startInterview = async (req, res) => {
  try {
    const { interviewType, role, difficulty, questionCount = 5 } = req.body;

    if (!interviewType || !role) {
      return res.status(400).json({ success: false, message: 'Interview type and role are required' });
    }

    // Generate questions
    const rawQuestions = await generateQuestions(interviewType, role, difficulty || 'medium', questionCount);

    const questionAnswers = rawQuestions.map(q => ({
      questionText: q.text,
      questionCategory: q.category || interviewType,
      userAnswer: '',
      feedback: { grammar: 0, confidence: 0, technical: 0, communication: 0, keywords: [], strengths: [], weaknesses: [], suggestions: [], overallFeedback: '' },
      score: 0,
      isAnswered: false
    }));

    const interview = await Interview.create({
      userId: req.user.id,
      interviewType,
      role,
      difficulty: difficulty || 'medium',
      status: 'in-progress',
      questionAnswers,
      totalQuestions: questionAnswers.length
    });

    res.status(201).json({
      success: true,
      interview: {
        _id: interview._id,
        interviewType: interview.interviewType,
        role: interview.role,
        difficulty: interview.difficulty,
        questions: interview.questionAnswers.map((qa, idx) => ({
          index: idx,
          text: qa.questionText,
          category: qa.questionCategory
        })),
        totalQuestions: interview.totalQuestions,
        status: interview.status
      }
    });
  } catch (error) {
    console.error('Start interview error:', error);
    res.status(500).json({ success: false, message: 'Failed to start interview: ' + error.message });
  }
};

// @desc    Submit answer for a question
// @route   POST /api/interviews/:id/answer
// @access  Private
const submitAnswer = async (req, res) => {
  try {
    const { questionIndex, answer, timeTaken } = req.body;
    const interview = await Interview.findById(req.params.id);

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found' });
    }

    if (interview.userId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    if (questionIndex < 0 || questionIndex >= interview.questionAnswers.length) {
      return res.status(400).json({ success: false, message: 'Invalid question index' });
    }

    const qa = interview.questionAnswers[questionIndex];

    // Evaluate answer with AI
    const feedback = await evaluateAnswer(
      qa.questionText, answer, interview.role, interview.interviewType
    );

    // Calculate per-question score
    const questionScore = Math.round(
      (feedback.grammar + feedback.confidence + feedback.technical + feedback.communication) / 4 * 10
    );

    // Update question answer
    interview.questionAnswers[questionIndex].userAnswer = answer;
    interview.questionAnswers[questionIndex].feedback = feedback;
    interview.questionAnswers[questionIndex].score = questionScore;
    interview.questionAnswers[questionIndex].timeTaken = timeTaken || 0;
    interview.questionAnswers[questionIndex].isAnswered = true;
    interview.answeredQuestions = interview.questionAnswers.filter(qa => qa.isAnswered).length;

    await interview.save();

    res.status(200).json({
      success: true,
      feedback,
      score: questionScore,
      answeredCount: interview.answeredQuestions,
      totalCount: interview.totalQuestions
    });
  } catch (error) {
    console.error('Submit answer error:', error);
    res.status(500).json({ success: false, message: 'Failed to submit answer: ' + error.message });
  }
};

// @desc    Complete interview and get results
// @route   POST /api/interviews/:id/complete
// @access  Private
const completeInterview = async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id);

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found' });
    }

    if (interview.userId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    // Calculate scores
    const scores = calculateScores(interview.questionAnswers);

    // Generate overall feedback
    const overallFeedback = await generateOverallFeedback(
      interview.questionAnswers, interview.role, interview.interviewType, scores
    );

    // Update interview
    interview.scores = scores;
    interview.overallFeedback = overallFeedback;
    interview.status = 'completed';
    interview.completedAt = new Date();
    interview.duration = Math.round((Date.now() - interview.createdAt) / 60000);

    await interview.save();

    // Update user statistics
    const user = await User.findById(req.user.id);
    const allInterviews = await Interview.find({ userId: req.user.id, status: 'completed' });

    user.totalInterviews = allInterviews.length;
    user.averageScore = Math.round(allInterviews.reduce((sum, i) => sum + (i.scores?.overall || 0), 0) / allInterviews.length);
    user.bestScore = Math.max(...allInterviews.map(i => i.scores?.overall || 0));
    user.lastInterviewDate = new Date();

    // Update streak
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const lastDate = user.lastInterviewDate;
    if (lastDate && lastDate.toDateString() === yesterday.toDateString()) {
      user.streak += 1;
    } else if (!lastDate || lastDate.toDateString() !== new Date().toDateString()) {
      user.streak = 1;
    }

    // Check achievements
    const newAchievements = [];
    if (user.totalInterviews === 1) newAchievements.push({ name: 'First Interview', description: 'Completed your first interview!', icon: '🎯' });
    if (user.totalInterviews === 10) newAchievements.push({ name: 'Interview Pro', description: 'Completed 10 interviews!', icon: '🏆' });
    if (scores.overall >= 90) newAchievements.push({ name: 'Excellence Award', description: 'Scored 90%+ in an interview!', icon: '⭐' });
    if (user.streak >= 7) newAchievements.push({ name: 'Week Streak', description: 'Practiced 7 days in a row!', icon: '🔥' });

    if (newAchievements.length > 0) {
      user.achievements.push(...newAchievements);
    }

    await user.save();

    const grade = getGrade(scores.overall);
    const percentile = getPercentile(scores.overall);

    res.status(200).json({
      success: true,
      result: {
        interviewId: interview._id,
        scores,
        grade,
        percentile,
        overallFeedback,
        questionAnswers: interview.questionAnswers,
        duration: interview.duration,
        newAchievements
      }
    });
  } catch (error) {
    console.error('Complete interview error:', error);
    res.status(500).json({ success: false, message: 'Failed to complete interview: ' + error.message });
  }
};

// @desc    Get interview history
// @route   GET /api/interviews/history
// @access  Private
const getHistory = async (req, res) => {
  try {
    const { page = 1, limit = 10, type, role, search } = req.query;

    const query = { userId: req.user.id, status: 'completed' };
    if (type) query.interviewType = type;
    if (role) query.role = new RegExp(role, 'i');

    const interviews = await Interview.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .select('interviewType role difficulty scores duration completedAt createdAt totalQuestions answeredQuestions');

    const total = await Interview.countDocuments(query);

    res.status(200).json({
      success: true,
      interviews,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        count: total
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get single interview detail
// @route   GET /api/interviews/:id
// @access  Private
const getInterview = async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id);

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found' });
    }

    if (interview.userId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    res.status(200).json({ success: true, interview });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get dashboard stats
// @route   GET /api/interviews/stats
// @access  Private
const getStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const [totalInterviews, recentInterviews, typeBreakdown] = await Promise.all([
      Interview.countDocuments({ userId, status: 'completed' }),
      Interview.find({ userId, status: 'completed' })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('interviewType role scores createdAt difficulty'),
      Interview.aggregate([
        { $match: { userId: mongoose.Types.ObjectId(userId), status: 'completed' } },
        { $group: { _id: '$interviewType', count: { $sum: 1 }, avgScore: { $avg: '$scores.overall' } } }
      ])
    ]);

    const allScores = await Interview.find({ userId, status: 'completed' }).select('scores createdAt');
    const avgScore = allScores.length > 0
      ? Math.round(allScores.reduce((sum, i) => sum + (i.scores?.overall || 0), 0) / allScores.length)
      : 0;

    const scoreHistory = allScores.slice(-10).map(i => ({
      date: i.createdAt,
      score: i.scores?.overall || 0
    }));

    const user = await require('../models/User').findById(userId).select('streak achievements bestScore');

    res.status(200).json({
      success: true,
      stats: {
        totalInterviews,
        avgScore,
        bestScore: user?.bestScore || 0,
        streak: user?.streak || 0,
        recentInterviews,
        typeBreakdown,
        scoreHistory,
        achievements: user?.achievements || []
      }
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get leaderboard
// @route   GET /api/interviews/leaderboard
// @access  Private
const getLeaderboard = async (req, res) => {
  try {
    const users = await User.find({ isActive: true })
      .sort({ averageScore: -1, totalInterviews: -1 })
      .limit(10)
      .select('name averageScore totalInterviews bestScore streak profilePhoto');

    res.status(200).json({ success: true, leaderboard: users });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { startInterview, submitAnswer, completeInterview, getHistory, getInterview, getStats, getLeaderboard };