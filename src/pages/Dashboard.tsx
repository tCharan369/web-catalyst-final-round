import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  BookOpen, 
  FileText, 
  Users, 
  TrendingUp, 
  Clock, 
  Award,
  Upload,
  BarChart,
  PlusCircle
} from 'lucide-react';

interface DashboardStats {
  totalResources: number;
  totalQuizzes: number;
  totalStudents: number;
  averageScore: number;
  recentActivity: Array<{
    id: string;
    type: 'resource' | 'quiz' | 'submission';
    title: string;
    timestamp: string;
  }>;
}

const Dashboard: React.FC = () => {
  const [mentor, setMentor] = useState<any>(null);
  // Mock completed quizzes for student progress
  const [completedQuizzes] = useState([
    { id: '1', title: 'Algebra Fundamentals', score: 9, totalPoints: 10, date: '2025-09-07' },
    { id: '2', title: 'Newton\'s Laws of Motion', score: 13, totalPoints: 15, date: '2025-09-05' },
    { id: '3', title: 'Chemical Reactions', score: 10, totalPoints: 12, date: '2025-09-03' },
  ]);
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalResources: 0,
    totalQuizzes: 0,
    totalStudents: 0,
    averageScore: 0,
    recentActivity: []
  });

  useEffect(() => {
    // Fetch mentor info for students
    if (user?.role === 'student' && user?.teacher) {
      fetch(`http://localhost:5000/api/auth/me`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      })
        .then(res => res.json())
        .then(me => {
          if (me.teacher) {
            fetch(`http://localhost:5000/api/auth/${me.teacher}`, {
              headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`,
              },
            })
              .then(res => res.json())
              .then(data => setMentor(data))
              .catch(() => setMentor(null));
          }
        });
    }
    // Mock data - replace with actual API calls
    setStats({
      totalResources: 24,
      totalQuizzes: 8,
      totalStudents: 156,
      averageScore: 85,
      recentActivity: [
        {
          id: '1',
          type: 'resource',
          title: 'Mathematics Chapter 5 - Algebra',
          timestamp: '2 hours ago'
        },
        {
          id: '2',
          type: 'quiz',
          title: 'Physics Quiz - Newton\'s Laws',
          timestamp: '1 day ago'
        },
        {
          id: '3',
          type: 'submission',
          title: 'Chemistry Assignment Submitted',
          timestamp: '2 days ago'
        }
      ]
    });
  }, []);

  const studentStats = [
    {
      icon: BookOpen,
      label: 'Resources Accessed',
      value: '42',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      icon: FileText,
      label: 'Quizzes Completed',
      value: '15',
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      icon: Award,
      label: 'Average Score',
      value: '88%',
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    },
    {
      icon: TrendingUp,
      label: 'Progress',
      value: '+12%',
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    }
  ];

  const teacherStats = [
    {
      icon: Upload,
      label: 'Resources Uploaded',
      value: stats.totalResources.toString(),
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      icon: FileText,
      label: 'Quizzes Created',
      value: stats.totalQuizzes.toString(),
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      icon: Users,
      label: 'Students',
      value: stats.totalStudents.toString(),
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    },
    {
      icon: BarChart,
      label: 'Avg. Score',
      value: `${stats.averageScore}%`,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    }
  ];

  const currentStats = user?.role === 'teacher' ? teacherStats : studentStats;

  const quickActions = user?.role === 'teacher' 
    ? [
        { icon: Upload, label: 'Upload Resource', href: '/materials' },
        { icon: PlusCircle, label: 'Create Quiz', href: '/assignments' },
        { icon: BarChart, label: 'View Analytics', href: '/profile' }
      ]
    : [
        { icon: BookOpen, label: 'Browse Materials', href: '/materials' },
        { icon: FileText, label: 'Take Quiz', href: '/assignments' },
        { icon: Award, label: 'View Progress', href: '/profile' }
      ];

  return (
    <div className="space-y-8">
      {/* Mentor Info for Students */}
      {user?.role === 'student' && mentor && (
        <div className="bg-white rounded-xl p-6 shadow-lg border border-blue-200 flex items-center mb-4">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mr-6">
            <Users className="h-8 w-8 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-blue-700">Your Mentor</h2>
            <p className="text-gray-800 font-semibold">{mentor.name}</p>
            <p className="text-gray-600">{mentor.email}</p>
          </div>
        </div>
      )}
      {/* Student Quiz Progress */}
      {user?.role === 'student' && (
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center space-x-2">
            <Award className="h-6 w-6 text-yellow-500" />
            <span>Recent Quiz Results</span>
          </h3>
          <div className="space-y-4">
            {completedQuizzes.length === 0 ? (
              <p className="text-gray-500">No quizzes completed yet.</p>
            ) : (
              completedQuizzes.map(q => (
                <div key={q.id} className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg">
                  <div>
                    <span className="font-medium text-gray-900">{q.title}</span>
                    <span className="ml-2 text-xs text-gray-500">{q.date}</span>
                  </div>
                  <div className="font-bold text-green-700">
                    {q.score}/{q.totalPoints} ({Math.round((q.score / q.totalPoints) * 100)}%)
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">
          Welcome back, {user?.name}! 👋
        </h1>
        <p className="text-blue-100 text-lg">
          {user?.role === 'teacher' 
            ? 'Ready to inspire and educate your students today?'
            : 'Continue your learning journey with us today!'
          }
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {currentStats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-200 border border-gray-100"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
                  <Icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <span className={`text-2xl font-bold ${stat.color}`}>
                  {stat.value}
                </span>
              </div>
              <p className="text-gray-600 font-medium">{stat.label}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h2>
            <div className="space-y-3">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <a
                    key={index}
                    href={action.href}
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors duration-200 group"
                  >
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                      <Icon className="h-5 w-5 text-white" />
                    </div>
                    <span className="font-medium text-gray-700 group-hover:text-gray-900">
                      {action.label}
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Activity</h2>
            <div className="space-y-4">
              {stats.recentActivity.map((activity) => {
                const getIcon = (type: string) => {
                  switch (type) {
                    case 'resource': return BookOpen;
                    case 'quiz': return FileText;
                    case 'submission': return Award;
                    default: return Clock;
                  }
                };
                
                const Icon = getIcon(activity.type);
                
                return (
                  <div
                    key={activity.id}
                    className="flex items-center space-x-4 p-4 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                  >
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                      <Icon className="h-5 w-5 text-gray-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{activity.title}</p>
                      <p className="text-sm text-gray-500 flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {activity.timestamp}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;