// ============================================
// models/Result.js - Result Schema
// ============================================

const mongoose = require('mongoose');

const ResultSchema = new mongoose.Schema({
  interviewId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Interview',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  scores: {
    communication: { type: Number, default: 0, min: 0, max: 100 },
    technical: { type: Number, default: 0, min: 0, max: 100 },
    confidence: { type: Number, default: 0, min: 0, max: 100 },
    problemSolving: { type: Number, default: 0, min: 0, max: 100 },
    overall: { type: Number, default: 0, min: 0, max: 100 }
  },
  grade: {
    type: String,
    enum: ['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F'],
    default: 'C'
  },
  feedback: {
    summary: String,
    strengths: [String],
    improvements: [String],
    resources: [{
      title: String,
      url: String,
      type: { type: String, enum: ['video', 'article', 'course', 'book'] }
    }]
  },
  performanceData: [{
    label: String,
    value: Number
  }],
  rank: { type: Number, default: 0 },
  percentile: { type: Number, default: 0 },
  certificateIssued: { type: Boolean, default: false },
  reportPath: { type: String, default: '' }
}, {
  timestamps: true
});

ResultSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Result', ResultSchema);