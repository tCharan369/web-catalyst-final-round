import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Play, 
  Plus,
  Calendar,
  Award,
  Users,
  BookOpen
} from 'lucide-react';

interface Quiz {
  id: string;
  title: string;
  description: string;
  subject: string;
  questions: number;
  timeLimit: number;
  totalPoints: number;
  dueDate: string;
  isCompleted?: boolean;
  score?: number;
  createdBy: {
    name: string;
  };
}

const Assignments: React.FC = () => {
  const { user } = useAuth();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  // Quiz creation modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newQuiz, setNewQuiz] = useState({
    title: '',
    description: '',
    subject: '',
    timeLimit: 30,
    dueDate: '',
    questions: [] as any[],
  });
  const [newQuestion, setNewQuestion] = useState({
    question: '',
    type: 'multiple-choice',
    options: ['', '', '', ''],
    correctAnswer: '',
    points: 1,
  });
  const [addingQuestion, setAddingQuestion] = useState(false);

  // Handle quiz creation
  const handleCreateQuiz = async () => {
    // TODO: API call to backend
    // For now, add to quizzes list
    setQuizzes(prev => [
      {
        id: String(Date.now()),
        title: newQuiz.title,
        description: newQuiz.description,
        subject: newQuiz.subject,
        questions: newQuiz.questions.length,
        timeLimit: newQuiz.timeLimit,
        totalPoints: newQuiz.questions.reduce((sum, q) => sum + (q.points || 1), 0),
        dueDate: newQuiz.dueDate,
        createdBy: { name: user?.name || 'You' },
      },
      ...quizzes,
    ]);
    setShowCreateModal(false);
    setNewQuiz({ title: '', description: '', subject: '', timeLimit: 30, dueDate: '', questions: [] });
  };

  // Add question to quiz
  const handleAddQuestion = () => {
    setNewQuiz(q => ({ ...q, questions: [...q.questions, newQuestion] }));
    setNewQuestion({ question: '', type: 'multiple-choice', options: ['', '', '', ''], correctAnswer: '', points: 1 });
    setAddingQuestion(false);
  };
  const [activeTab, setActiveTab] = useState<'available' | 'completed' | 'created'>('available');
  const [loading, setLoading] = useState(true);

  // Mock data
  useEffect(() => {
    const mockQuizzes: Quiz[] = [
      {
        id: '1',
        title: 'Algebra Fundamentals',
        description: 'Test your understanding of basic algebraic concepts and equations',
        subject: 'Mathematics',
        questions: 10,
        timeLimit: 30,
        totalPoints: 100,
        dueDate: '2024-01-20',
        createdBy: { name: 'Dr. Smith' }
      },
      {
        id: '2',
        title: 'Newton\'s Laws of Motion',
        description: 'Comprehensive quiz on Newton\'s three laws and their applications',
        subject: 'Physics',
        questions: 15,
        timeLimit: 45,
        totalPoints: 150,
        dueDate: '2024-01-18',
        isCompleted: true,
        score: 128,
        createdBy: { name: 'Prof. Johnson' }
      },
      {
        id: '3',
        title: 'Chemical Reactions',
        description: 'Quiz covering different types of chemical reactions and balancing equations',
        subject: 'Chemistry',
        questions: 12,
        timeLimit: 40,
        totalPoints: 120,
        dueDate: '2024-01-25',
        createdBy: { name: 'Dr. Brown' }
      }
    ];

    setQuizzes(mockQuizzes);
    setLoading(false);
  }, []);

  const availableQuizzes = quizzes.filter(quiz => !quiz.isCompleted);
  const completedQuizzes = quizzes.filter(quiz => quiz.isCompleted);
  const createdQuizzes = user?.role === 'teacher' ? quizzes : [];

  const getStatusColor = (dueDate: string, isCompleted?: boolean) => {
    if (isCompleted) return 'text-green-600 bg-green-100';
    
    const due = new Date(dueDate);
    const now = new Date();
    const daysDiff = Math.ceil((due.getTime() - now.getTime()) / (1000 * 3600 * 24));
    
    if (daysDiff < 0) return 'text-red-600 bg-red-100';
    if (daysDiff <= 2) return 'text-orange-600 bg-orange-100';
    return 'text-blue-600 bg-blue-100';
  };

  const getStatusText = (dueDate: string, isCompleted?: boolean) => {
    if (isCompleted) return 'Completed';
    
    const due = new Date(dueDate);
    const now = new Date();
    const daysDiff = Math.ceil((due.getTime() - now.getTime()) / (1000 * 3600 * 24));
    
    if (daysDiff < 0) return 'Overdue';
    if (daysDiff === 0) return 'Due Today';
    if (daysDiff === 1) return 'Due Tomorrow';
    return `${daysDiff} days left`;
  };

  const startQuiz = (quizId: string) => {
    console.log('Starting quiz:', quizId);
    // Navigation to quiz attempt page would be implemented here
  };

  const renderQuizCard = (quiz: Quiz) => {
    const statusColor = getStatusColor(quiz.dueDate, quiz.isCompleted);
    const statusText = getStatusText(quiz.dueDate, quiz.isCompleted);

    return (
      <div
        key={quiz.id}
        className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-200 border border-gray-100"
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">{quiz.title}</h3>
            <p className="text-sm text-gray-600">{quiz.subject}</p>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColor}`}>
            {statusText}
          </span>
        </div>

        {/* Description */}
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{quiz.description}</p>

        {/* Quiz Info */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm">
          <div className="flex items-center space-x-1">
            <BookOpen className="h-4 w-4 text-gray-400" />
            <span className="text-gray-600">{quiz.questions} questions</span>
          </div>
          <div className="flex items-center space-x-1">
            <Clock className="h-4 w-4 text-gray-400" />
            <span className="text-gray-600">{quiz.timeLimit} min</span>
          </div>
          <div className="flex items-center space-x-1">
            <Award className="h-4 w-4 text-gray-400" />
            <span className="text-gray-600">{quiz.totalPoints} pts</span>
          </div>
          <div className="flex items-center space-x-1">
            <Calendar className="h-4 w-4 text-gray-400" />
            <span className="text-gray-600">{new Date(quiz.dueDate).toLocaleDateString()}</span>
          </div>
        </div>

        {/* Score (if completed) */}
        {quiz.isCompleted && quiz.score && (
          <div className="mb-4 p-3 bg-green-50 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-green-700 font-medium">Your Score</span>
              <span className="text-green-800 font-bold">
                {quiz.score}/{quiz.totalPoints} ({Math.round((quiz.score / quiz.totalPoints) * 100)}%)
              </span>
            </div>
          </div>
        )}

        {/* Teacher Info */}
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">By {quiz.createdBy.name}</span>
          
          {/* Action Button */}
          {user?.role === 'student' && (
            <button
              onClick={() => startQuiz(quiz.id)}
              disabled={quiz.isCompleted}
              className={`flex items-center space-x-1 px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                quiz.isCompleted
                  ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {quiz.isCompleted ? (
                <>
                  <CheckCircle className="h-4 w-4" />
                  <span>Completed</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  <span>Start Quiz</span>
                </>
              )}
            </button>
          )}

           {user?.role === 'teacher' && (
             <div className="flex items-center space-x-2">
               <a
                 href={`/quiz/${quiz.id}/submissions`}
                 className="flex items-center space-x-1 px-3 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
               >
                 <Users className="h-4 w-4" />
                 <span className="text-sm">View Submissions</span>
               </a>
             </div>
           )}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Quiz Creation Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white rounded-xl p-8 shadow-lg w-full max-w-2xl relative">
            <button
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              onClick={() => setShowCreateModal(false)}
            >
              &times;
            </button>
            <h2 className="text-2xl font-bold mb-4">Create Quiz</h2>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Quiz Title"
                value={newQuiz.title}
                onChange={e => setNewQuiz(q => ({ ...q, title: e.target.value }))}
                className="w-full px-4 py-2 border rounded-lg"
              />
              <input
                type="text"
                placeholder="Description"
                value={newQuiz.description}
                onChange={e => setNewQuiz(q => ({ ...q, description: e.target.value }))}
                className="w-full px-4 py-2 border rounded-lg"
              />
              <input
                type="text"
                placeholder="Subject"
                value={newQuiz.subject}
                onChange={e => setNewQuiz(q => ({ ...q, subject: e.target.value }))}
                className="w-full px-4 py-2 border rounded-lg"
              />
              <input
                type="number"
                placeholder="Time Limit (min)"
                value={newQuiz.timeLimit}
                onChange={e => setNewQuiz(q => ({ ...q, timeLimit: Number(e.target.value) }))}
                className="w-full px-4 py-2 border rounded-lg"
              />
              <input
                type="date"
                placeholder="Due Date"
                value={newQuiz.dueDate}
                onChange={e => setNewQuiz(q => ({ ...q, dueDate: e.target.value }))}
                className="w-full px-4 py-2 border rounded-lg"
              />
              {/* Questions List */}
              <div>
                <h3 className="font-semibold mb-2">Questions</h3>
                {newQuiz.questions.length === 0 && <p className="text-gray-400">No questions added yet.</p>}
                <ul className="mb-2">
                  {newQuiz.questions.map((q, idx) => (
                    <li key={idx} className="mb-1 text-sm">{idx + 1}. {q.question} <span className="text-xs text-gray-500">({q.type})</span></li>
                  ))}
                </ul>
                {!addingQuestion ? (
                  <button
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg"
                    onClick={() => setAddingQuestion(true)}
                  >Add Question</button>
                ) : (
                  <div className="border rounded-lg p-4 mt-2">
                    <input
                      type="text"
                      placeholder="Question text"
                      value={newQuestion.question}
                      onChange={e => setNewQuestion(q => ({ ...q, question: e.target.value }))}
                      className="w-full px-2 py-1 border rounded mb-2"
                    />
                    <select
                      value={newQuestion.type}
                      onChange={e => setNewQuestion(q => ({ ...q, type: e.target.value }))}
                      className="w-full px-2 py-1 border rounded mb-2"
                    >
                      <option value="multiple-choice">Multiple Choice</option>
                      <option value="short-answer">Short Answer</option>
                    </select>
                    {newQuestion.type === 'multiple-choice' && (
                      <div className="space-y-1 mb-2">
                        {newQuestion.options.map((opt, i) => (
                          <input
                            key={i}
                            type="text"
                            placeholder={`Option ${i + 1}`}
                            value={opt}
                            onChange={e => {
                              const opts = [...newQuestion.options];
                              opts[i] = e.target.value;
                              setNewQuestion(q => ({ ...q, options: opts }));
                            }}
                            className="w-full px-2 py-1 border rounded"
                          />
                        ))}
                        <input
                          type="text"
                          placeholder="Correct Answer"
                          value={newQuestion.correctAnswer}
                          onChange={e => setNewQuestion(q => ({ ...q, correctAnswer: e.target.value }))}
                          className="w-full px-2 py-1 border rounded"
                        />
                      </div>
                    )}
                    {newQuestion.type === 'short-answer' && (
                      <div className="mb-2">
                        <input
                          type="text"
                          placeholder="Correct Answer"
                          value={newQuestion.correctAnswer}
                          onChange={e => setNewQuestion(q => ({ ...q, correctAnswer: e.target.value }))}
                          className="w-full px-2 py-1 border rounded"
                        />
                      </div>
                    )}
                    <input
                      type="number"
                      placeholder="Points"
                      value={newQuestion.points}
                      onChange={e => setNewQuestion(q => ({ ...q, points: Number(e.target.value) }))}
                      className="w-full px-2 py-1 border rounded mb-2"
                    />
                    <div className="flex space-x-2">
                      <button
                        className="px-4 py-2 bg-green-600 text-white rounded-lg"
                        onClick={handleAddQuestion}
                      >Save Question</button>
                      <button
                        className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg"
                        onClick={() => setAddingQuestion(false)}
                      >Cancel</button>
                    </div>
                  </div>
                )}
              </div>
              <button
                className="mt-4 px-6 py-3 bg-green-600 text-white rounded-lg font-bold"
                onClick={handleCreateQuiz}
                disabled={!newQuiz.title || !newQuiz.description || !newQuiz.subject || newQuiz.questions.length === 0}
              >Create Quiz</button>
            </div>
          </div>
        </div>
      )}
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {user?.role === 'teacher' ? 'Quiz Management' : 'Assignments & Quizzes'}
          </h1>
          <p className="text-gray-600 mt-2">
            {user?.role === 'teacher' 
              ? 'Create and manage quizzes for your students'
              : 'Complete your assignments and track your progress'
            }
          </p>
        </div>
        
        {user?.role === 'teacher' && (
          <button className="mt-4 md:mt-0 flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg hover:from-green-700 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl">
            <Plus className="h-5 w-5" />
            <span>Create Quiz</span>
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {user?.role === 'student' && (
            <>
              <button
                onClick={() => setActiveTab('available')}
                className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                  activeTab === 'available'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Available ({availableQuizzes.length})
              </button>
              <button
                onClick={() => setActiveTab('completed')}
                className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                  activeTab === 'completed'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Completed ({completedQuizzes.length})
              </button>
            </>
          )}
          
          {user?.role === 'teacher' && (
            <button
              onClick={() => setActiveTab('created')}
              className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                activeTab === 'created'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              My Quizzes ({createdQuizzes.length})
            </button>
          )}
        </nav>
      </div>

      {/* Quiz Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {activeTab === 'available' && availableQuizzes.map(renderQuizCard)}
        {activeTab === 'completed' && completedQuizzes.map(renderQuizCard)}
        {activeTab === 'created' && createdQuizzes.map(renderQuizCard)}
      </div>

      {/* Empty State */}
      {((activeTab === 'available' && availableQuizzes.length === 0) ||
        (activeTab === 'completed' && completedQuizzes.length === 0) ||
        (activeTab === 'created' && createdQuizzes.length === 0)) && (
        <div className="text-center py-12">
          <AlertCircle className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <p className="text-gray-500 text-lg">
            {activeTab === 'available' && 'No quizzes available'}
            {activeTab === 'completed' && 'No completed quizzes'}
            {activeTab === 'created' && 'No quizzes created yet'}
          </p>
          <p className="text-gray-400">
            {activeTab === 'available' && 'Check back later for new assignments'}
            {activeTab === 'completed' && 'Complete some quizzes to see them here'}
            {activeTab === 'created' && 'Create your first quiz to get started'}
          </p>
        </div>
      )}
    </div>
  );
};

export default Assignments;