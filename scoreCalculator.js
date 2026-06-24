// ============================================
// utils/scoreCalculator.js
// ============================================

/**
 * Calculate scores from question-answer pairs
 */
const calculateScores = (questionAnswers) => {
  if (!questionAnswers || questionAnswers.length === 0) {
    return { communication: 0, technical: 0, confidence: 0, problemSolving: 0, overall: 0 };
  }

  const answered = questionAnswers.filter(qa => qa.isAnswered && qa.userAnswer);

  if (answered.length === 0) {
    return { communication: 0, technical: 0, confidence: 0, problemSolving: 0, overall: 0 };
  }

  let totalComm = 0, totalTech = 0, totalConf = 0, totalPS = 0;

  answered.forEach(qa => {
    const fb = qa.feedback || {};
    totalComm += (fb.communication || 0) * 10;
    totalTech += (fb.technical || 0) * 10;
    totalConf += (fb.confidence || 0) * 10;
    // Problem solving is derived from technical + confidence
    totalPS += ((fb.technical || 0) * 6 + (fb.confidence || 0) * 4) * 10 / 10;
  });

  const count = answered.length;
  const communication = Math.round(totalComm / count);
  const technical = Math.round(totalTech / count);
  const confidence = Math.round(totalConf / count);
  const problemSolving = Math.round(totalPS / count);
  const overall = Math.round((communication + technical + confidence + problemSolving) / 4);

  return {
    communication: Math.min(100, communication),
    technical: Math.min(100, technical),
    confidence: Math.min(100, confidence),
    problemSolving: Math.min(100, problemSolving),
    overall: Math.min(100, overall)
  };
};

/**
 * Determine grade from overall score
 */
const getGrade = (score) => {
  if (score >= 95) return 'A+';
  if (score >= 85) return 'A';
  if (score >= 75) return 'B+';
  if (score >= 65) return 'B';
  if (score >= 55) return 'C+';
  if (score >= 45) return 'C';
  if (score >= 35) return 'D';
  return 'F';
};

/**
 * Calculate percentile (mock calculation based on score distribution)
 */
const getPercentile = (score) => {
  // Simulated normal distribution
  if (score >= 90) return 95 + Math.round(Math.random() * 4);
  if (score >= 80) return 80 + Math.round(Math.random() * 14);
  if (score >= 70) return 60 + Math.round(Math.random() * 19);
  if (score >= 60) return 40 + Math.round(Math.random() * 19);
  if (score >= 50) return 20 + Math.round(Math.random() * 19);
  return Math.round(Math.random() * 19);
};

/**
 * Calculate answer quality metrics
 */
const analyzeAnswer = (answer) => {
  if (!answer || answer.trim().length === 0) {
    return { wordCount: 0, sentenceCount: 0, avgWordLength: 0, isAdequate: false };
  }

  const words = answer.trim().split(/\s+/);
  const sentences = answer.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const avgWordLength = words.reduce((sum, w) => sum + w.length, 0) / words.length;

  return {
    wordCount: words.length,
    sentenceCount: sentences.length,
    avgWordLength: Math.round(avgWordLength * 10) / 10,
    isAdequate: words.length >= 20
  };
};

/**
 * Extract keywords from text
 */
const extractKeywords = (text) => {
  const stopWords = new Set(['the', 'is', 'at', 'which', 'on', 'a', 'an', 'and', 'or', 'but', 'in', 'with', 'to', 'of', 'for', 'it', 'this', 'that', 'i', 'we', 'you', 'he', 'she', 'they', 'my', 'your', 'our', 'have', 'has', 'had', 'be', 'been', 'are', 'was', 'were', 'will', 'would', 'can', 'could', 'should', 'do', 'did', 'does', 'not', 'by', 'from', 'as', 'so', 'if', 'then', 'than', 'also', 'into', 'about']);
  
  if (!text) return [];
  
  return text.toLowerCase()
    .replace(/[^a-zA-Z\s]/g, '')
    .split(/\s+/)
    .filter(word => word.length > 3 && !stopWords.has(word))
    .slice(0, 10);
};

module.exports = { calculateScores, getGrade, getPercentile, analyzeAnswer, extractKeywords };