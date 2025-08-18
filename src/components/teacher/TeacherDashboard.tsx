import React from 'react';
import Layout from '../shared/Layout';
import CodeGenerator from './CodeGenerator';
import AttendanceList from './AttendanceList';

const TeacherDashboard: React.FC = () => {
  return (
    <Layout title="Teacher Dashboard">
      <div className="space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Smart Attendance Manager
          </h1>
          <p className="text-gray-600">
            Generate attendance codes and track student participation in real-time
          </p>
        </div>
        
        <div className="grid gap-8 lg:grid-cols-1">
          <CodeGenerator />
          <AttendanceList />
        </div>
      </div>
    </Layout>
  );
};

export default TeacherDashboard;