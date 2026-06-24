// ============================================
// models/Interview.js - Interview Schema
// ============================================

const mongoose = require('mongoose');

const QuestionAnswerSchema = new mongoose.Schema({
  questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
  questionText: { type: String, required: true },
  questionCategory: { type: String, default: 'general' },
  userAnswer: { type: String, default: '' },
  aiAnswer: { type: String, default: '' },
  feedback: {
    grammar: { type: Number, min: 0, max: 10, default: 0 },
    confidence: { type: Number, min: 0, max: 10, default: 0 },
    technical: { type: Number, min: 0, max: 10, default: 0 },
    communication: { type: Number, min: 0, max: 10, default: 0 },
    keywords: [String],
    strengths: [String],
    weaknesses: [String],
    suggestions: [String],
    overallFeedback: { type: String, default: '' }
  },
  score: { type: Number, min: 0, max: 100, default: 0 },
  timeTaken: { type: Number, default: 0 }, // seconds
  isAnswered: { type: Boolean, default: false }
});

const InterviewSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  interviewType: {
    type: String,
    enum: ['hr', 'technical', 'aptitude', 'mixed'],
    required: true
  },
  role: {
    type: String,
    required: true,
    default: 'General'
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed', 'abandoned'],
    default: 'pending'
  },
  questionAnswers: [QuestionAnswerSchema],
  totalQuestions: { type: Number, default: 0 },
  answeredQuestions: { type: Number, default: 0 },
  // Scores
  scores: {
    communication: { type: Number, default: 0 },
    technical: { type: Number, default: 0 },
    confidence: { type: Number, default: 0 },
    problemSolving: { type: Number, default: 0 },
    overall: { type: Number, default: 0 }
  },
  // Overall feedback
  overallFeedback: {
    summary: { type: String, default: '' },
    strengths: [String],
    improvements: [String],
    resources: [String]
  },
  duration: { type: Number, default: 0 }, // minutes
  completedAt: { type: Date, default: null },
  certificate: {
    issued: { type: Boolean, default: false },
    url: { type: String, default: '' }
  }
}, {
  timestamps: true
});

// Index for faster queries
InterviewSchema.index({ userId: 1, createdAt: -1 });
InterviewSchema.index({ userId: 1, status: 1 });

module.exports = mongoose.model('Interview', InterviewSchema);
