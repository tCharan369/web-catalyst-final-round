const express = require('express');
const Submission = require('../models/Submission');
const Quiz = require('../models/Quiz');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Submit quiz
router.post('/', protect, async (req, res) => {
  try {
    const { quizId, answers, timeSpent } = req.body;

    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    // Check if already submitted
    const existingSubmission = await Submission.findOne({
      quiz: quizId,
      student: req.user.userId
    });

    if (existingSubmission) {
      return res.status(400).json({ message: 'Quiz already submitted' });
    }

    // Grade the submission
    let score = 0;
    const gradedAnswers = answers.map((answer, index) => {
      const question = quiz.questions[index];
      const isCorrect = answer.answer.toLowerCase().trim() === question.correctAnswer.toLowerCase().trim();
      const pointsEarned = isCorrect ? (question.points || 1) : 0;
      
      score += pointsEarned;

      return {
        questionId: question._id,
        answer: answer.answer,
        isCorrect,
        pointsEarned
      };
    });

    const submission = new Submission({
      quiz: quizId,
      student: req.user.userId,
      answers: gradedAnswers,
      score,
      totalPoints: quiz.totalPoints,
      timeSpent,
      isGraded: true
    });

    await submission.save();

    res.status(201).json({
      message: 'Quiz submitted successfully',
      submission: {
        score,
        totalPoints: quiz.totalPoints,
        percentage: Math.round((score / quiz.totalPoints) * 100)
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get student's submissions
router.get('/my-submissions', protect, async (req, res) => {
  try {
    const submissions = await Submission.find({ student: req.user.userId })
      .populate('quiz', 'title subject totalPoints')
      .sort({ submittedAt: -1 });

    res.json(submissions);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get submissions for a quiz (teachers only)
router.get('/quiz/:quizId', protect, async (req, res) => {
  try {
    const submissions = await Submission.find({ quiz: req.params.quizId })
      .populate('student', 'name email')
      .populate('quiz', 'title totalPoints')
      .sort({ submittedAt: -1 });

    res.json(submissions);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;