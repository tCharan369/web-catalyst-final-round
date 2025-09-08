import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  User, 
  Mail, 
  BookOpen, 
  Award, 
  TrendingUp, 
  Calendar,
  Edit,
  Save,
  X,
  BarChart3,
  Clock,
  Target
} from 'lucide-react';

const Profile: React.FC = () => {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    bio: 'Passionate about learning and growing every day.',
    grade: '12th Grade',
    subject: 'Mathematics & Physics'
  });

  // Mock progress data
  const progressData = {
    totalQuizzes: 15,
    completedQuizzes: 12,
    averageScore: 88,
    totalStudyHours: 45,
    streak: 7,
    achievements: [
      { id: 1, title: 'Quiz Master', description: 'Completed 10 quizzes', date: '2024-01-15' },
      { id: 2, title: 'Perfect Score', description: 'Scored 100% on a quiz', date: '2024-01-10' },
      { id: 3, title: 'Study Streak', description: '7 days learning streak', date: '2024-01-08' }
    ],
    subjectProgress: [
      { subject: 'Mathematics', score: 92, quizzes: 5 },
      { subject: 'Physics', score: 88, quizzes: 4 },
      { subject: 'Chemistry', score: 85, quizzes: 3 }
    ]
  };

  const handleSave = () => {
    // In a real app, this would update the user profile via API
    console.log('Saving profile:', profileData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setProfileData({
      name: user?.name || '',
      email: user?.email || '',
      bio: 'Passionate about learning and growing every day.',
      grade: '12th Grade',
      subject: 'Mathematics & Physics'
    });
    setIsEditing(false);
  };

  const StatCard: React.FC<{ 
    icon: React.ElementType; 
    label: string; 
    value: string | number; 
    color: string;
    bgColor: string;
  }> = ({ icon: Icon, label, value, color, bgColor }) => (
    <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
      <div className="flex items-center justify-between">
        <div className={`w-12 h-12 ${bgColor} rounded-lg flex items-center justify-center`}>
          <Icon className={`h-6 w-6 ${color}`} />
        </div>
        <span className={`text-2xl font-bold ${color}`}>{value}</span>
      </div>
      <p className="mt-4 font-medium text-gray-700">{label}</p>
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Profile Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div className="flex items-center space-x-6">
            <div className="w-24 h-24 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <User className="h-12 w-12 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold mb-2">{profileData.name}</h1>
              <p className="text-blue-100 mb-1">{profileData.email}</p>
              <p className="text-blue-200 capitalize">{user?.role}</p>
            </div>
          </div>
          
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="mt-4 md:mt-0 flex items-center space-x-2 px-6 py-3 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg transition-all duration-200"
          >
            <Edit className="h-5 w-5" />
            <span>Edit Profile</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Information */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Profile Information</h2>
            
            {isEditing ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                  <input
                    type="text"
                    value={profileData.name}
                    onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={profileData.email}
                    onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
                  <textarea
                    value={profileData.bio}
                    onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                {user?.role === 'student' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Grade</label>
                    <input
                      type="text"
                      value={profileData.grade}
                      onChange={(e) => setProfileData({ ...profileData, grade: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                )}
                
                {user?.role === 'teacher' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                    <input
                      type="text"
                      value={profileData.subject}
                      onChange={(e) => setProfileData({ ...profileData, subject: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                )}
                
                <div className="flex space-x-3">
                  <button
                    onClick={handleSave}
                    className="flex-1 flex items-center justify-center space-x-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200"
                  >
                    <Save className="h-4 w-4" />
                    <span>Save</span>
                  </button>
                  <button
                    onClick={handleCancel}
                    className="flex-1 flex items-center justify-center space-x-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors duration-200"
                  >
                    <X className="h-4 w-4" />
                    <span>Cancel</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <Mail className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-700">{profileData.email}</span>
                </div>
                
                <div>
                  <p className="text-gray-700 leading-relaxed">{profileData.bio}</p>
                </div>
                
                {user?.role === 'student' && (
                  <div className="flex items-center space-x-3">
                    <BookOpen className="h-5 w-5 text-gray-400" />
                    <span className="text-gray-700">{profileData.grade}</span>
                  </div>
                )}
                
                {user?.role === 'teacher' && (
                  <div className="flex items-center space-x-3">
                    <BookOpen className="h-5 w-5 text-gray-400" />
                    <span className="text-gray-700">{profileData.subject}</span>
                  </div>
                )}
                
                <div className="flex items-center space-x-3">
                  <Calendar className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-700">Member since January 2024</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Progress & Stats */}
        <div className="lg:col-span-2 space-y-6">
          {/* Stats Grid */}
          {user?.role === 'student' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                icon={Target}
                label="Quizzes Completed"
                value={progressData.completedQuizzes}
                color="text-blue-600"
                bgColor="bg-blue-100"
              />
              <StatCard
                icon={Award}
                label="Average Score"
                value={`${progressData.averageScore}%`}
                color="text-green-600"
                bgColor="bg-green-100"
              />
              <StatCard
                icon={Clock}
                label="Study Hours"
                value={progressData.totalStudyHours}
                color="text-purple-600"
                bgColor="bg-purple-100"
              />
              <StatCard
                icon={TrendingUp}
                label="Study Streak"
                value={`${progressData.streak} days`}
                color="text-orange-600"
                bgColor="bg-orange-100"
              />
            </div>
          )}

          {/* Subject Progress */}
          {user?.role === 'student' && (
            <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
              <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center space-x-2">
                <BarChart3 className="h-6 w-6 text-blue-600" />
                <span>Subject Progress</span>
              </h3>
              
              <div className="space-y-4">
                {progressData.subjectProgress.map((subject, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-gray-900">{subject.subject}</span>
                        <span className="text-sm text-gray-600">{subject.score}% ({subject.quizzes} quizzes)</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${subject.score}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent Achievements */}
          {user?.role === 'student' && (
            <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
              <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center space-x-2">
                <Award className="h-6 w-6 text-yellow-500" />
                <span>Recent Achievements</span>
              </h3>
              
              <div className="space-y-4">
                {progressData.achievements.map((achievement) => (
                  <div key={achievement.id} className="flex items-center space-x-4 p-4 bg-yellow-50 rounded-lg">
                    <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center">
                      <Award className="h-5 w-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{achievement.title}</h4>
                      <p className="text-sm text-gray-600">{achievement.description}</p>
                    </div>
                    <span className="text-xs text-gray-500">{achievement.date}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;