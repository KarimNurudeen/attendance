import React from 'react';
import { User, History, CheckCircle, LogIn } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const Navigation: React.FC = () => {
  const location = useLocation();

  const navItems = [
    { path: '/teacher', icon: LogIn, label: 'Teacher Login', color: 'blue' },
    { path: '/student', icon: CheckCircle, label: 'Mark Attendance', color: 'green' },
    { path: '/history', icon: History, label: 'View History', color: 'purple' }
  ];

  const getButtonClasses = (path: string, color: string) => {
    const isActive = location.pathname === path;
    const baseClasses = 'flex flex-col items-center justify-center p-6 rounded-xl shadow-lg transition-all duration-300 hover:scale-105';
    
    if (isActive) {
      return `${baseClasses} bg-${color}-600 text-white shadow-xl`;
    }
    
    return `${baseClasses} bg-white text-${color}-600 hover:bg-${color}-50 border border-${color}-200`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <User className="mx-auto w-16 h-16 text-gray-600 mb-6" />
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Smart Attendance Manager
          </h1>
          <p className="text-xl text-gray-600 mb-2">
            Efficient attendance tracking for modern classrooms
          </p>
          <p className="text-gray-500">
            Choose your role to get started
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {navItems.map(({ path, icon: Icon, label, color }) => (
            <Link
              key={path}
              to={path}
              className={getButtonClasses(path, color)}
            >
              <Icon className="w-12 h-12 mb-4" />
              <span className="text-lg font-semibold">{label}</span>
              <span className="text-sm opacity-75 mt-2 text-center">
                {path === '/teacher' && 'Generate codes & view attendance'}
                {path === '/student' && 'Submit attendance with code'}
                {path === '/history' && 'View your attendance records'}
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-12 text-center">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">How it works</h2>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="text-center">
                <div className="bg-blue-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2">
                  <span className="text-blue-600 font-bold">1</span>
                </div>
                <p className="text-sm text-gray-600">Teacher generates attendance code</p>
              </div>
              <div className="text-center">
                <div className="bg-green-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2">
                  <span className="text-green-600 font-bold">2</span>
                </div>
                <p className="text-sm text-gray-600">Students submit ID and code</p>
              </div>
              <div className="text-center">
                <div className="bg-purple-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2">
                  <span className="text-purple-600 font-bold">3</span>
                </div>
                <p className="text-sm text-gray-600">Real-time tracking & history</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Navigation;