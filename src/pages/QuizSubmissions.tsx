import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

interface Submission {
  student: { name: string; email: string };
  score: number;
  totalPoints: number;
  submittedAt: string;
  answers: { questionId: string; answer: string; isCorrect: boolean; pointsEarned: number }[];
}

const mockSubmissions: Submission[] = [
  {
    student: { name: 'Alice', email: 'alice@example.com' },
    score: 8,
    totalPoints: 10,
    submittedAt: '2025-09-08T10:00:00Z',
    answers: [
      { questionId: '1', answer: '4', isCorrect: true, pointsEarned: 1 },
      { questionId: '2', answer: 'x=4', isCorrect: true, pointsEarned: 2 },
    ],
  },
  {
    student: { name: 'Bob', email: 'bob@example.com' },
    score: 6,
    totalPoints: 10,
    submittedAt: '2025-09-08T11:00:00Z',
    answers: [
      { questionId: '1', answer: '3', isCorrect: false, pointsEarned: 0 },
      { questionId: '2', answer: 'x=4', isCorrect: true, pointsEarned: 2 },
    ],
  },
];

const QuizSubmissions: React.FC = () => {
  const { quizId } = useParams();
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  // TODO: Fetch submissions from backend
  useEffect(() => {
    setSubmissions(mockSubmissions);
  }, [quizId]);

  return (
    <div className="max-w-3xl mx-auto p-8 bg-white rounded-xl shadow-lg mt-8">
      <h2 className="text-2xl font-bold mb-4">Student Submissions</h2>
      {submissions.length === 0 ? (
        <p className="text-gray-500">No submissions yet.</p>
      ) : (
        <table className="w-full border">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2 text-left">Student</th>
              <th className="p-2 text-left">Score</th>
              <th className="p-2 text-left">Submitted At</th>
            </tr>
          </thead>
          <tbody>
            {submissions.map((sub, idx) => (
              <tr key={idx} className="border-t">
                <td className="p-2">{sub.student.name} <span className="text-xs text-gray-400">({sub.student.email})</span></td>
                <td className="p-2">{sub.score}/{sub.totalPoints}</td>
                <td className="p-2">{new Date(sub.submittedAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default QuizSubmissions;
