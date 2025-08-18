import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { NotificationProvider } from './contexts/NotificationContext';
import Notifications from './components/shared/Notifications';
import Navigation from './components/navigation/Navigation';
import Login from './components/auth/Login';
import TeacherDashboard from './components/teacher/TeacherDashboard';
import AttendanceSubmission from './components/student/AttendanceSubmission';
import StudentHistory from './components/student/StudentHistory';

// Protected Route Component for Teachers
const ProtectedTeacherRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return user ? <>{children}</> : <Login />;
};

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <Router>
          <div className="App">
            <Notifications />
            <Routes>
              <Route path="/" element={<Navigation />} />
              <Route 
                path="/teacher" 
                element={
                  <ProtectedTeacherRoute>
                    <TeacherDashboard />
                  </ProtectedTeacherRoute>
                } 
              />
              <Route path="/student" element={<AttendanceSubmission />} />
              <Route path="/history" element={<StudentHistory />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </Router>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;