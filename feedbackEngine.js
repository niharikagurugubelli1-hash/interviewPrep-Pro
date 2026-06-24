// ============================================
// utils/feedbackEngine.js - AI Feedback Engine
// ============================================

const { GoogleGenerativeAI } = require('@google/generative-ai');
const { analyzeAnswer, extractKeywords } = require('./scoreCalculator');

let genAI;
try {
  if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here') {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
} catch (e) {
  console.log('Gemini AI not initialized:', e.message);
}

/**
 * Generate interview questions using Gemini AI
 */
const generateQuestions = async (interviewType, role, difficulty, count = 5) => {
  const prompt = `You are an expert technical interviewer. Generate exactly ${count} interview questions for a ${role} position.
Interview Type: ${interviewType} interview
Difficulty: ${difficulty}

Return ONLY a valid JSON array with this exact structure, no markdown, no extra text:
[
  {
    "text": "question text here",
    "category": "${interviewType}",
    "difficulty": "${difficulty}",
    "expectedKeywords": ["keyword1", "keyword2", "keyword3"],
    "tips": ["tip1", "tip2"]
  }
]

Generate exactly ${count} questions. Make them professional and relevant to ${role} for ${interviewType} interview.`;

  try {
    if (genAI) {
      const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      // Clean and parse JSON
      const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const questions = JSON.parse(cleaned);
      return Array.isArray(questions) ? questions.slice(0, count) : getFallbackQuestions(interviewType, role, difficulty, count);
    }
  } catch (error) {
    console.error('Gemini question generation error:', error.message);
  }

  return getFallbackQuestions(interviewType, role, difficulty, count);
};

/**
 * Evaluate user answer using Gemini AI
 */
const evaluateAnswer = async (question, userAnswer, role, interviewType) => {
  const answerMetrics = analyzeAnswer(userAnswer);

  if (!userAnswer || userAnswer.trim().length < 5) {
    return getDefaultFeedback(0);
  }

  const prompt = `You are an expert ${interviewType} interviewer evaluating a candidate for a ${role} position.

Question: "${question}"
Candidate's Answer: "${userAnswer}"

Evaluate the answer and return ONLY a valid JSON object with this exact structure, no markdown, no extra text:
{
  "grammar": 7,
  "confidence": 6,
  "technical": 7,
  "communication": 8,
  "keywords": ["relevant", "keywords", "found"],
  "strengths": ["strength 1", "strength 2"],
  "weaknesses": ["weakness 1"],
  "suggestions": ["suggestion 1", "suggestion 2"],
  "overallFeedback": "A paragraph of detailed constructive feedback"
}

Score each metric from 0-10. Be fair, constructive, and specific.`;

  try {
    if (genAI) {
      const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const feedback = JSON.parse(cleaned);
      return validateFeedback(feedback);
    }
  } catch (error) {
    console.error('Gemini evaluation error:', error.message);
  }

  // Fallback: rule-based scoring
  return generateRuleBasedFeedback(userAnswer, answerMetrics);
};

/**
 * Generate overall interview feedback
 */
const generateOverallFeedback = async (questionAnswers, role, interviewType, scores) => {
  const answeredCount = questionAnswers.filter(qa => qa.isAnswered).length;

  const prompt = `You are an expert interviewer. Provide overall feedback for a ${role} candidate's ${interviewType} interview.

Performance Summary:
- Questions Answered: ${answeredCount}/${questionAnswers.length}
- Communication Score: ${scores.communication}/100
- Technical Score: ${scores.technical}/100
- Confidence Score: ${scores.confidence}/100
- Overall Score: ${scores.overall}/100

Return ONLY a valid JSON object with this exact structure:
{
  "summary": "2-3 sentence overall summary",
  "strengths": ["strength1", "strength2", "strength3"],
  "improvements": ["area1", "area2", "area3"],
  "resources": ["Resource: topic1", "Resource: topic2", "Resource: topic3"]
}`;

  try {
    if (genAI) {
      const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      return JSON.parse(cleaned);
    }
  } catch (error) {
    console.error('Gemini overall feedback error:', error.message);
  }

  return {
    summary: `You completed a ${interviewType} interview for the ${role} position with an overall score of ${scores.overall}/100.`,
    strengths: ['Attempted all questions', 'Showed willingness to engage', 'Demonstrated communication skills'],
    improvements: ['Practice more technical concepts', 'Work on answer structure', 'Improve confidence'],
    resources: ['LeetCode for technical practice', 'Coursera for skill development', 'Mock interview platforms']
  };
};

// ---- Helper functions ----

const validateFeedback = (fb) => {
  return {
    grammar: Math.min(10, Math.max(0, Number(fb.grammar) || 5)),
    confidence: Math.min(10, Math.max(0, Number(fb.confidence) || 5)),
    technical: Math.min(10, Math.max(0, Number(fb.technical) || 5)),
    communication: Math.min(10, Math.max(0, Number(fb.communication) || 5)),
    keywords: Array.isArray(fb.keywords) ? fb.keywords.slice(0, 5) : [],
    strengths: Array.isArray(fb.strengths) ? fb.strengths.slice(0, 3) : [],
    weaknesses: Array.isArray(fb.weaknesses) ? fb.weaknesses.slice(0, 3) : [],
    suggestions: Array.isArray(fb.suggestions) ? fb.suggestions.slice(0, 3) : [],
    overallFeedback: String(fb.overallFeedback || 'No feedback available.')
  };
};

const getDefaultFeedback = (score = 0) => ({
  grammar: score, confidence: score, technical: score, communication: score,
  keywords: [], strengths: [], weaknesses: ['No answer provided'],
  suggestions: ['Please provide an answer to receive feedback'],
  overallFeedback: 'No answer was provided for this question.'
});

const generateRuleBasedFeedback = (answer, metrics) => {
  const wordCount = metrics.wordCount;
  let grammar = 5, confidence = 5, technical = 5, communication = 5;

  if (wordCount > 100) { communication = 7; confidence = 7; }
  else if (wordCount > 50) { communication = 6; confidence = 6; }
  else if (wordCount > 20) { communication = 5; confidence = 5; }
  else { communication = 3; confidence = 3; }

  // Check for technical keywords
  const techWords = ['algorithm', 'function', 'database', 'api', 'class', 'object', 'array', 'loop', 'variable', 'framework', 'library', 'server', 'client', 'http', 'sql', 'nosql'];
  const foundTech = techWords.filter(w => answer.toLowerCase().includes(w));
  technical = Math.min(9, 4 + foundTech.length);

  const keywords = extractKeywords(answer);

  return {
    grammar, confidence, technical, communication,
    keywords: keywords.slice(0, 5),
    strengths: wordCount > 50 ? ['Provided a detailed answer', 'Good communication effort'] : ['Attempted the question'],
    weaknesses: wordCount < 30 ? ['Answer too brief', 'Needs more elaboration'] : ['Could be more specific'],
    suggestions: ['Use the STAR method for answers', 'Include specific examples', 'Practice speaking with confidence'],
    overallFeedback: `Your answer contained ${wordCount} words. ${wordCount > 50 ? 'Good effort!' : 'Try to elaborate more.'} Focus on providing specific examples and structured responses.`
  };
};

const getFallbackQuestions = (interviewType, role, difficulty, count) => {
  const questionBank = {
    hr: [
      { text: "Tell me about yourself.", category: "hr", difficulty: "easy", expectedKeywords: ["experience", "skills", "background"], tips: ["Keep it professional", "Focus on relevant experience"] },
      { text: "What are your greatest strengths and weaknesses?", category: "hr", difficulty: "easy", expectedKeywords: ["strength", "weakness", "improvement"], tips: ["Be honest", "Show self-awareness"] },
      { text: "Where do you see yourself in 5 years?", category: "hr", difficulty: "medium", expectedKeywords: ["goal", "career", "growth"], tips: ["Align with company goals", "Be ambitious but realistic"] },
      { text: "Why do you want to work here?", category: "hr", difficulty: "medium", expectedKeywords: ["company", "culture", "opportunity"], tips: ["Research the company", "Be specific"] },
      { text: "Describe a challenging situation you faced and how you handled it.", category: "hr", difficulty: "medium", expectedKeywords: ["challenge", "solution", "result"], tips: ["Use STAR method", "Focus on positive outcome"] },
      { text: "How do you handle stress and pressure?", category: "hr", difficulty: "medium", expectedKeywords: ["stress", "manage", "prioritize"], tips: ["Give specific techniques", "Show resilience"] },
      { text: "What motivates you?", category: "hr", difficulty: "easy", expectedKeywords: ["passion", "goal", "achievement"], tips: ["Be genuine", "Connect to role"] },
    ],
    technical: {
      'Web Developer': [
        { text: "Explain the difference between `==` and `===` in JavaScript.", category: "technical", difficulty: "easy", expectedKeywords: ["type coercion", "strict equality", "comparison"], tips: ["Give code examples", "Explain type coercion"] },
        { text: "What is the CSS Box Model?", category: "technical", difficulty: "easy", expectedKeywords: ["margin", "padding", "border", "content"], tips: ["Draw it out mentally", "Explain each layer"] },
        { text: "Explain REST API principles.", category: "technical", difficulty: "medium", expectedKeywords: ["stateless", "HTTP", "endpoint", "JSON"], tips: ["Cover all principles", "Give examples"] },
        { text: "What is the JavaScript Event Loop?", category: "technical", difficulty: "hard", expectedKeywords: ["call stack", "event queue", "asynchronous", "callback"], tips: ["Explain call stack first", "Use diagrams mentally"] },
        { text: "Explain the difference between SQL and NoSQL databases.", category: "technical", difficulty: "medium", expectedKeywords: ["schema", "scalability", "ACID", "document"], tips: ["Compare with examples", "Give use cases"] },
      ],
      'Python Developer': [
        { text: "Explain Python decorators with an example.", category: "technical", difficulty: "medium", expectedKeywords: ["function", "wrapper", "decorator", "syntax"], tips: ["Give a real example", "Explain use cases"] },
        { text: "What is the difference between a list and a tuple in Python?", category: "technical", difficulty: "easy", expectedKeywords: ["mutable", "immutable", "performance", "syntax"], tips: ["Focus on mutability", "Give examples"] },
        { text: "Explain OOP concepts in Python.", category: "technical", difficulty: "medium", expectedKeywords: ["class", "inheritance", "polymorphism", "encapsulation"], tips: ["Cover all four pillars", "Use Python syntax"] },
        { text: "What are Python generators?", category: "technical", difficulty: "hard", expectedKeywords: ["yield", "lazy evaluation", "memory", "iterator"], tips: ["Explain yield keyword", "Compare to regular functions"] },
        { text: "Explain the GIL in Python.", category: "technical", difficulty: "hard", expectedKeywords: ["Global Interpreter Lock", "threading", "multiprocessing"], tips: ["Explain limitations", "Suggest workarounds"] },
      ],
      'Java Developer': [
        { text: "Explain the 4 pillars of OOP in Java.", category: "technical", difficulty: "medium", expectedKeywords: ["encapsulation", "inheritance", "polymorphism", "abstraction"], tips: ["Give Java-specific examples", "Use code snippets"] },
        { text: "What is the difference between an interface and an abstract class in Java?", category: "technical", difficulty: "medium", expectedKeywords: ["implement", "extend", "default", "abstract"], tips: ["Cover Java 8+ features", "Give use cases"] },
        { text: "Explain Java memory management and garbage collection.", category: "technical", difficulty: "hard", expectedKeywords: ["heap", "stack", "GC", "memory leak"], tips: ["Cover JVM basics", "Explain GC types"] },
        { text: "What are Java Streams?", category: "technical", difficulty: "medium", expectedKeywords: ["lambda", "functional", "pipeline", "collect"], tips: ["Show examples", "Compare to loops"] },
        { text: "Explain multithreading in Java.", category: "technical", difficulty: "hard", expectedKeywords: ["thread", "synchronized", "deadlock", "concurrent"], tips: ["Cover Thread class vs Runnable", "Discuss issues"] },
      ],
      'Data Analyst': [
        { text: "What is the difference between supervised and unsupervised learning?", category: "technical", difficulty: "medium", expectedKeywords: ["labeled", "unlabeled", "classification", "clustering"], tips: ["Give examples of each", "Mention algorithms"] },
        { text: "Explain the concept of overfitting and how to prevent it.", category: "technical", difficulty: "medium", expectedKeywords: ["regularization", "cross-validation", "training", "test"], tips: ["Explain bias-variance tradeoff", "List prevention methods"] },
        { text: "What are the key steps in a data analysis project?", category: "technical", difficulty: "easy", expectedKeywords: ["collection", "cleaning", "EDA", "modeling", "visualization"], tips: ["Follow a structured approach", "Mention tools"] },
        { text: "Explain SQL JOINs with examples.", category: "technical", difficulty: "medium", expectedKeywords: ["INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "FULL JOIN"], tips: ["Use visual examples", "Cover all types"] },
        { text: "What is A/B testing?", category: "technical", difficulty: "medium", expectedKeywords: ["hypothesis", "control", "variant", "significance"], tips: ["Explain statistical significance", "Give business example"] },
      ]
    },
    aptitude: [
      { text: "If a train travels 120 km in 2 hours, what is its speed in km/h?", category: "aptitude", difficulty: "easy", expectedKeywords: ["speed", "distance", "time", "60"], tips: ["Use speed = distance/time formula", "Show your work"] },
      { text: "What comes next in the series: 2, 4, 8, 16, ?", category: "aptitude", difficulty: "easy", expectedKeywords: ["32", "pattern", "double", "geometric"], tips: ["Find the pattern first", "Check if it's geometric"] },
      { text: "A shopkeeper sells an item for ₹120 and makes a 20% profit. What was the cost price?", category: "aptitude", difficulty: "medium", expectedKeywords: ["100", "profit", "cost price", "selling price"], tips: ["Cost price = SP × 100/(100+profit%)", "Verify your answer"] },
      { text: "If A is faster than B, and B is faster than C, who is the slowest?", category: "aptitude", difficulty: "easy", expectedKeywords: ["C", "slowest", "comparison", "logic"], tips: ["Use logical deduction", "Draw a ranking"] },
      { text: "Arrange in ascending order: 3/4, 2/3, 5/8, 7/10", category: "aptitude", difficulty: "medium", expectedKeywords: ["5/8", "2/3", "7/10", "3/4", "decimal"], tips: ["Convert to decimals", "Then compare"] },
      { text: "Find the odd one out: Apple, Mango, Carrot, Banana", category: "aptitude", difficulty: "easy", expectedKeywords: ["Carrot", "vegetable", "fruit"], tips: ["Look for the category difference", "Think about classification"] },
      { text: "If 6 workers can complete a job in 12 days, how many days will 9 workers take?", category: "aptitude", difficulty: "medium", expectedKeywords: ["8", "inverse", "workers", "days"], tips: ["Use inverse proportion", "Total work = 6×12"] },
    ],
    mixed: []
  };

  let questions = [];

  if (interviewType === 'hr') {
    questions = questionBank.hr;
  } else if (interviewType === 'technical') {
    const roleQuestions = questionBank.technical[role] || questionBank.technical['Web Developer'];
    questions = roleQuestions;
  } else if (interviewType === 'aptitude') {
    questions = questionBank.aptitude;
  } else {
    // Mixed: take from all
    const hrQ = questionBank.hr.slice(0, 2);
    const techQ = (questionBank.technical[role] || questionBank.technical['Web Developer']).slice(0, 2);
    const aptQ = questionBank.aptitude.slice(0, 2);
    questions = [...hrQ, ...techQ, ...aptQ];
  }

  // Filter by difficulty if possible
  const filtered = questions.filter(q => q.difficulty === difficulty);
  const pool = filtered.length >= count ? filtered : questions;

  // Shuffle and return
  return pool.sort(() => Math.random() - 0.5).slice(0, count).map(q => ({
    ...q,
    isAIGenerated: false
  }));
};

module.exports = { generateQuestions, evaluateAnswer, generateOverallFeedback };