import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface Student {
  _id: string;
  name: string;
  email: string;
  profile?: {
    grade?: string;
    avatar?: string;
  };
}

const API_BASE = 'http://localhost:5000';

const TeacherStudents: React.FC = () => {
  const { user, token } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.role === 'teacher') {
      fetch(`${API_BASE}/api/auth/teacher/${user.id}/students`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })
        .then(res => res.json())
        .then(data => {
          setStudents(data.students || []);
          setLoading(false);
        })
        .catch(() => {
          setError('Failed to fetch students');
          setLoading(false);
        });
    }
  }, [user, token]);

  return (
    <div className="max-w-3xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-6">My Students</h1>
      {loading ? (
        <div>Loading...</div>
      ) : error ? (
        <div className="text-red-500">{error}</div>
      ) : students.length === 0 ? (
        <div>No students assigned yet.</div>
      ) : (
        <ul className="space-y-4">
          {students.map(student => (
            <li key={student._id} className="bg-white rounded-lg shadow p-4 flex items-center space-x-4">
              {student.profile?.avatar ? (
                <img src={student.profile.avatar} alt="avatar" className="h-10 w-10 rounded-full" />
              ) : (
                <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 font-bold">
                  {student.name[0]}
                </div>
              )}
              <div>
                <div className="font-semibold">{student.name}</div>
                <div className="text-sm text-gray-500">{student.email}</div>
                {student.profile?.grade && (
                  <div className="text-xs text-blue-500">Grade: {student.profile.grade}</div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default TeacherStudents;
