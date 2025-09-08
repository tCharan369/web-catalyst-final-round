const express = require('express');
const Quiz = require('../models/Quiz');
const Submission = require('../models/Submission');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Get all quizzes
router.get('/', protect, async (req, res) => {
  try {
    const { subject, grade } = req.query;
    const filter = { isActive: true };
    
    if (subject) filter.subject = subject;
    if (grade) filter.grade = grade;

    const quizzes = await Quiz.find(filter)
      .populate('createdBy', 'name')
      .select('-questions.correctAnswer') // Hide correct answers
      .sort({ createdAt: -1 });

    res.json(quizzes);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create quiz (teachers only)
router.post('/', protect, async (req, res) => {
  try {
    const { title, description, subject, grade, questions, timeLimit, dueDate } = req.body;

    const totalPoints = questions.reduce((sum, q) => sum + (q.points || 1), 0);

    const quiz = new Quiz({
      title,
      description,
      subject,
      grade,
      questions,
      timeLimit,
      totalPoints,
      dueDate,
      createdBy: req.user.userId
    });

    await quiz.save();
    await quiz.populate('createdBy', 'name');

    res.status(201).json({
      message: 'Quiz created successfully',
      quiz
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get quiz for attempt (students)
router.get('/:id/attempt', protect, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('createdBy', 'name')
      .select('-questions.correctAnswer');

    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    // Check if student already submitted
    const existingSubmission = await Submission.findOne({
      quiz: req.params.id,
      student: req.user.userId
    });

    if (existingSubmission) {
      return res.status(400).json({ message: 'Quiz already submitted' });
    }

    res.json(quiz);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;