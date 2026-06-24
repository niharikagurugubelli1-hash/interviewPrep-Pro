// ============================================
// models/Question.js - Question Bank Schema
// ============================================

const mongoose = require('mongoose');

const QuestionSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    enum: ['hr', 'technical', 'aptitude', 'behavioral', 'situational'],
    required: true
  },
  role: {
    type: String,
    default: 'general'
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  expectedKeywords: [String],
  sampleAnswer: { type: String, default: '' },
  tips: [String],
  tags: [String],
  isAIGenerated: { type: Boolean, default: false },
  usageCount: { type: Number, default: 0 }
}, {
  timestamps: true
});

QuestionSchema.index({ category: 1, role: 1, difficulty: 1 });

module.exports = mongoose.model('Question', QuestionSchema);