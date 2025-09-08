import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface Question {
  question: string;
  type: 'multiple-choice' | 'short-answer';
  options?: string[];
  points: number;
}

interface Quiz {
  id: string;
  title: string;
  description: string;
  questions: Question[];
  totalPoints: number;
}

const mockQuiz: Quiz = {
  id: '1',
  title: 'Algebra Fundamentals',
  description: 'Test your understanding of basic algebraic concepts and equations',
  totalPoints: 10,
  questions: [
    {
      question: 'What is 2 + 2?',
      type: 'multiple-choice',
      options: ['3', '4', '5', '6'],
      points: 1,
    },
    {
      question: 'Solve for x: x + 3 = 7',
      type: 'short-answer',
      points: 2,
    },
  ],
};

const AttemptQuiz: React.FC = () => {
  const { user } = useAuth();
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<{ [key: number]: string }>({});
  const [submitting, setSubmitting] = useState(false);

  // TODO: Fetch quiz by quizId from backend
  const quiz = mockQuiz;

  const handleChange = (idx: number, value: string) => {
    setAnswers(a => ({ ...a, [idx]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    // TODO: Submit answers to backend
    setTimeout(() => {
      setSubmitting(false);
      alert('Quiz submitted!');
      navigate('/assignments');
    }, 1000);
  };

  return (
    <div className="max-w-2xl mx-auto p-8 bg-white rounded-xl shadow-lg mt-8">
      <h2 className="text-2xl font-bold mb-2">{quiz.title}</h2>
      <p className="mb-6 text-gray-600">{quiz.description}</p>
      <form onSubmit={handleSubmit} className="space-y-6">
        {quiz.questions.map((q, idx) => (
          <div key={idx} className="border-b pb-4 mb-4">
            <p className="font-medium mb-2">{idx + 1}. {q.question}</p>
            {q.type === 'multiple-choice' ? (
              <div className="space-y-2">
                {q.options?.map((opt, i) => (
                  <label key={i} className="flex items-center space-x-2">
                    <input
                      type="radio"
                      name={`q${idx}`}
                      value={opt}
                      checked={answers[idx] === opt}
                      onChange={() => handleChange(idx, opt)}
                      className="form-radio"
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            ) : (
              <input
                type="text"
                value={answers[idx] || ''}
                onChange={e => handleChange(idx, e.target.value)}
                className="w-full px-4 py-2 border rounded-lg"
                placeholder="Your answer"
              />
            )}
          </div>
        ))}
        <button
          type="submit"
          className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold mt-4"
          disabled={submitting}
        >
          {submitting ? 'Submitting...' : 'Submit Answers'}
        </button>
      </form>
    </div>
  );
};

export default AttemptQuiz;
