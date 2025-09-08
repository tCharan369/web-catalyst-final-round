import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface Student {
  _id: string;
  name: string;
  email: string;
  role: string;
}

const API_BASE = 'http://localhost:5000';

const AssignStudents: React.FC = () => {
  const [assignedStudents, setAssignedStudents] = useState<Student[]>([]);
  const { user, token } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user || !user.id) {
      setError('User not found. Please log in again.');
      return;
    }
    if (user.role === 'teacher') {
      fetch(`${API_BASE}/api/auth`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })
        .then(async res => {
          if (res.status === 401) {
            setError('Session expired or unauthorized. Please log in again.');
            setLoading(false);
            return;
          }
          const data = await res.json();
          setStudents((data.users || []).filter((u: Student) => u.role === 'student'));
          setLoading(false);
        })
        .catch(() => {
          setError('Failed to fetch students');
          setLoading(false);
        });
    }
  }, [user, token]);

  // Removed unused handleAssign function

  const handleAddStudent = async (studentId: string) => {
    setError('');
    setSuccess('');
    if (!user || !user.id) {
      setError('User not found. Please log in again.');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/api/auth/assign-students`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ teacherId: user.id, studentIds: [studentId] }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess(`Student added successfully!`);
        // Add student to assignedStudents list
        const added = students.find(s => s._id === studentId);
        if (added) setAssignedStudents(prev => [...prev, added]);
      } else {
        setError(data.message || 'Failed to add student');
      }
    } catch {
      setError('Failed to add student');
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-6">Assign Students</h1>
      {loading ? (
        <div>Loading...</div>
      ) : error ? (
        <div className="text-red-500">{error}</div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {students.map(student => (
              <div key={student._id} className="bg-white shadow rounded-lg p-6 flex flex-col justify-between">
                <div>
                  <h2 className="text-lg font-semibold mb-2">{student.name}</h2>
                  <p className="text-gray-600 mb-1">Email: {student.email}</p>
                  <p className="text-gray-600 mb-1">Role: {student.role}</p>
                </div>
                <button
                  className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  onClick={() => handleAddStudent(student._id)}
                >
                  Add
                </button>
              </div>
            ))}
          </div>
          {assignedStudents.length > 0 && (
            <div>
              <h2 className="text-xl font-bold mb-4">Assigned Students</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {assignedStudents.map(student => (
                  <div key={student._id} className="bg-blue-50 shadow rounded-lg p-6 flex flex-col justify-between border border-blue-200">
                    <div>
                      <h2 className="text-lg font-semibold mb-2 text-blue-700">{student.name}</h2>
                      <p className="text-gray-700 mb-1">Email: {student.email}</p>
                      <p className="text-gray-700 mb-1">Role: {student.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
      {success && <div className="text-green-500 mt-4">{success}</div>}
    </div>
  );
};

export default AssignStudents;
