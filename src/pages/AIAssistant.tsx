import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  Brain, 
  Send, 
  Sparkles, 
  BookOpen, 
  HelpCircle,
  Lightbulb,
  MessageSquare,
  Wand2
} from 'lucide-react';

interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
}

interface GeneratedQuestion {
  question: string;
  type: 'multiple-choice' | 'short-answer';
  options?: string[];
  correctAnswer: string;
  points: number;
}

const AIAssistant: React.FC = () => {
  const API_BASE = "http://localhost:5000";
  const { user, token: authToken } = useAuth();
  // Materials for Doubt Assistant
  const [materials, setMaterials] = useState<any[]>([]);
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>('');
  const [materialsLoading, setMaterialsLoading] = useState(true);

  // Fetch materials for students
  React.useEffect(() => {
    if (user?.role === 'student') {
      fetch('http://localhost:5000/api/resources')
        .then(res => res.json())
        .then(data => {
          setMaterials(data);
          setMaterialsLoading(false);
        })
        .catch(() => setMaterialsLoading(false));
    }
  }, [user]);
  const [activeTab, setActiveTab] = useState<'doubt' | 'quiz'>('doubt');
  
  // Doubt Assistant State
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'ai',
      content: 'Hello! I\'m your AI learning assistant. Ask me any question about your studies, and I\'ll help explain concepts in simple terms.',
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Quiz Generator State
  const [quizTopic, setQuizTopic] = useState('');
  const [quizDifficulty, setQuizDifficulty] = useState('medium');
  const [questionCount, setQuestionCount] = useState(5);
  const [generatedQuestions, setGeneratedQuestions] = useState<GeneratedQuestion[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // Sample questions for common topics
  const sampleQuestions = [
    "Explain Newton's first law of motion",
    "What is photosynthesis?",
    "How do you solve quadratic equations?",
    "What are the types of chemical bonds?",
    "Explain the water cycle"
  ];

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    try {
      // Get JWT token from localStorage or context
      const token = authToken || localStorage.getItem('token');
      // Get selected material title for context
      let materialTitle = '';
      if (user?.role === 'student' && selectedMaterialId) {
        const mat = materials.find(m => m._id === selectedMaterialId);
        materialTitle = mat ? mat.title : '';
      }
  const res = await fetch(`${API_BASE}/api/ai/doubt-assistant`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ question: userMessage.content, material: materialTitle }),
      });
      if (res.ok) {
        const data = await res.json();
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: 'ai',
          content: data.answer,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, aiMessage]);
      } else {
        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          type: 'ai',
          content: 'Sorry, I could not fetch an answer at this time.',
          timestamp: new Date()
        }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: 'Error connecting to AI service.',
        timestamp: new Date()
      }]);
    }
    setIsTyping(false);
  };

  const generateAIResponse = (question: string): string => {
    const questionLower = question.toLowerCase();
    
    if (questionLower.includes('newton') && questionLower.includes('first')) {
      return 'Newton\'s First Law states that an object at rest stays at rest and an object in motion stays in motion with the same speed and in the same direction, unless acted upon by an unbalanced force. This is also known as the law of inertia. Think of it like this: if you slide a book across a table, it will eventually stop due to friction (the unbalanced force), but in space with no friction, it would continue moving forever!';
    }
    
    if (questionLower.includes('photosynthesis')) {
      return 'Photosynthesis is the process by which green plants and some other organisms use sunlight to synthesize foods with the help of chlorophyll. The simple equation is: 6CO₂ + 6H₂O + light energy → C₆H₁₂O₆ + 6O₂. Essentially, plants take in carbon dioxide from the air and water from their roots, then use sunlight to convert these into glucose (sugar) for energy and release oxygen as a byproduct.';
    }
    
    if (questionLower.includes('quadratic')) {
      return 'Quadratic equations are in the form ax² + bx + c = 0. There are several methods to solve them: 1) Factoring (if possible), 2) Using the quadratic formula: x = (-b ± √(b²-4ac))/(2a), or 3) Completing the square. The quadratic formula works for all quadratic equations. The discriminant (b²-4ac) tells us about the nature of roots: positive = two real roots, zero = one repeated root, negative = complex roots.';
    }
    
    return 'That\'s an interesting question! While I can provide general explanations, I\'d recommend breaking down complex topics into smaller parts. Could you be more specific about which aspect you\'d like me to explain? I\'m here to help make learning easier by providing clear, step-by-step explanations.';
  };

  const handleGenerateQuiz = async () => {
    if (!quizTopic.trim()) return;

    setIsGenerating(true);

    // Simulate API call to generate questions
    setTimeout(() => {
      const mockQuestions: GeneratedQuestion[] = [
        {
          question: `What is the main concept behind ${quizTopic}?`,
          type: 'multiple-choice',
          options: [
            'Basic definition and principles',
            'Advanced theoretical framework',
            'Practical applications only',
            'Historical background'
          ],
          correctAnswer: 'Basic definition and principles',
          points: 2
        },
        {
          question: `Explain the significance of ${quizTopic} in real-world applications.`,
          type: 'short-answer',
          correctAnswer: `${quizTopic} is significant because it provides foundational understanding that applies to various real-world scenarios and helps in problem-solving.`,
          points: 3
        },
        {
          question: `Which of the following best describes ${quizTopic}?`,
          type: 'multiple-choice',
          options: [
            'A complex theoretical concept',
            'A practical problem-solving tool',
            'A fundamental principle',
            'An outdated theory'
          ],
          correctAnswer: 'A fundamental principle',
          points: 2
        }
      ];

      setGeneratedQuestions(mockQuestions.slice(0, questionCount));
      setIsGenerating(false);
    }, 2000);
  };

  const handleSampleQuestion = (question: string) => {
    setInputMessage(question);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="mx-auto w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mb-4">
          <Brain className="h-8 w-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900">AI Learning Assistant</h1>
        <p className="text-gray-600 mt-2">
          {user?.role === 'teacher' 
            ? 'Generate quiz questions and get teaching assistance'
            : 'Get instant help with your doubts and questions'
          }
        </p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex justify-center space-x-8">
          <button
            onClick={() => setActiveTab('doubt')}
            className={`py-3 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors duration-200 ${
              activeTab === 'doubt'
                ? 'border-purple-500 text-purple-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <MessageSquare className="h-4 w-4" />
            <span>Doubt Assistant</span>
          </button>
          
          {user?.role === 'teacher' && (
            <button
              onClick={() => setActiveTab('quiz')}
              className={`py-3 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors duration-200 ${
                activeTab === 'quiz'
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Wand2 className="h-4 w-4" />
              <span>Quiz Generator</span>
            </button>
          )}
        </nav>
      </div>

      {/* Doubt Assistant Tab */}
      {activeTab === 'doubt' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Material Selection Sidebar for students */}
          {user?.role === 'student' && (
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 sticky top-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                  <BookOpen className="h-5 w-5 text-blue-500" />
                  <span>Select Material</span>
                </h3>
                {materialsLoading ? (
                  <div className="text-gray-500">Loading materials...</div>
                ) : (
                  <select
                    value={selectedMaterialId}
                    onChange={e => setSelectedMaterialId(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Choose a material...</option>
                    {materials.map(mat => (
                      <option key={mat._id} value={mat._id}>{mat.title}</option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          )}

          {/* Chat Interface */}
          <div className={user?.role === 'student' ? "lg:col-span-3" : "lg:col-span-4"}>
            <div className="bg-white rounded-xl shadow-lg border border-gray-100 h-96 flex flex-col">
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
                        message.type === 'user'
                          ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {message.type === 'ai' && (
                        <div className="flex items-center space-x-2 mb-2">
                          <Brain className="h-4 w-4 text-purple-600" />
                          <span className="text-xs font-medium text-purple-600">AI Assistant</span>
                        </div>
                      )}
                      <p className="text-sm leading-relaxed">{message.content}</p>
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-gray-100 px-4 py-3 rounded-2xl">
                      <div className="flex items-center space-x-2">
                        <Brain className="h-4 w-4 text-purple-600" />
                        <span className="text-xs font-medium text-purple-600">AI Assistant</span>
                      </div>
                      <div className="flex items-center space-x-1 mt-2">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Input */}
              <div className="p-6 border-t border-gray-200">
                <div className="flex items-center space-x-4">
                  {user?.role === 'student' && (
                    <select
                      value={selectedMaterialId}
                      onChange={e => setSelectedMaterialId(e.target.value)}
                      className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      style={{ minWidth: 200 }}
                    >
                      <option value="">Choose a material...</option>
                      {materials.map(mat => (
                        <option key={mat._id} value={mat._id}>{mat.title}</option>
                      ))}
                    </select>
                  )}
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder={user?.role === 'student' ? "Ask a question about the selected material..." : "Ask me anything about your studies..."}
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-full focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors duration-200"
                    disabled={user?.role === 'student' && !selectedMaterialId}
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={!inputMessage.trim() || isTyping || (user?.role === 'student' && !selectedMaterialId)}
                    className="p-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full hover:from-purple-600 hover:to-pink-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl"
                  >
                    <Send className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quiz Generator Tab */}
      {activeTab === 'quiz' && user?.role === 'teacher' && (
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-xl p-8 shadow-lg border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center space-x-2">
              <Sparkles className="h-6 w-6 text-purple-600" />
              <span>AI Quiz Generator</span>
            </h2>

            {/* Quiz Generation Form */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Topic</label>
                <input
                  type="text"
                  value={quizTopic}
                  onChange={(e) => setQuizTopic(e.target.value)}
                  placeholder="e.g., Photosynthesis, Algebra, etc."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors duration-200"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty</label>
                <select
                  value={quizDifficulty}
                  onChange={(e) => setQuizDifficulty(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors duration-200"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Questions</label>
                <select
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors duration-200"
                >
                  <option value={3}>3 Questions</option>
                  <option value={5}>5 Questions</option>
                  <option value={10}>10 Questions</option>
                  <option value={15}>15 Questions</option>
                </select>
              </div>
            </div>

            {/* Generate Button */}
            <button
              onClick={handleGenerateQuiz}
              disabled={!quizTopic.trim() || isGenerating}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 px-6 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl flex items-center justify-center space-x-2"
            >
              {isGenerating ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Generating Questions...</span>
                </>
              ) : (
                <>
                  <Wand2 className="h-5 w-5" />
                  <span>Generate Quiz Questions</span>
                </>
              )}
            </button>

            {/* Generated Questions */}
            {generatedQuestions.length > 0 && (
              <div className="mt-8 space-y-6">
                <h3 className="text-xl font-semibold text-gray-900">Generated Questions</h3>
                
                {generatedQuestions.map((question, index) => (
                  <div key={index} className="p-6 border border-gray-200 rounded-lg">
                    <div className="flex items-start justify-between mb-4">
                      <h4 className="text-lg font-medium text-gray-900">
                        Question {index + 1}
                      </h4>
                      <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
                        {question.points} pts
                      </span>
                    </div>
                    
                    <p className="text-gray-800 mb-4">{question.question}</p>
                    
                    {question.type === 'multiple-choice' && question.options && (
                      <div className="space-y-2">
                        {question.options.map((option, optionIndex) => (
                          <div
                            key={optionIndex}
                            className={`p-3 rounded-lg border ${
                              option === question.correctAnswer
                                ? 'border-green-500 bg-green-50 text-green-800'
                                : 'border-gray-200 bg-gray-50'
                            }`}
                          >
                            {String.fromCharCode(65 + optionIndex)}. {option}
                            {option === question.correctAnswer && (
                              <span className="ml-2 text-green-600 font-medium">(Correct)</span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {question.type === 'short-answer' && (
                      <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-sm text-blue-800">
                          <strong>Sample Answer:</strong> {question.correctAnswer}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
                
                <button
                  className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-700 transition-colors duration-200"
                  onClick={async () => {
                    if (!quizTopic.trim() || generatedQuestions.length === 0) return;
                    try {
                      const res = await fetch('/api/quizzes', {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                          topic: quizTopic,
                          difficulty: quizDifficulty,
                          questions: generatedQuestions,
                        }),
                      });
                      if (res.ok) {
                        alert('Quiz created and published!');
                        setGeneratedQuestions([]);
                        // Optionally refresh quizzes/notifications here
                      } else {
                        alert('Failed to create quiz.');
                      }
                    } catch (err) {
                      alert('Error creating quiz.');
                    }
                  }}
                >
                  Create Quiz from Generated Questions
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AIAssistant;