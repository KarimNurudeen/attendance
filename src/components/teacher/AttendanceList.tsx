import React, { useState, useEffect } from 'react';
import { Users, Download, Calendar, Filter, Clock, CheckCircle } from 'lucide-react';
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useAuth } from '../../contexts/AuthContext';
import { AttendanceRecord } from '../../types';
import { useNotifications } from '../../contexts/NotificationContext';

const AttendanceList: React.FC = () => {
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [filteredRecords, setFilteredRecords] = useState<AttendanceRecord[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  
  const { user } = useAuth();
  const { addNotification } = useNotifications();

  useEffect(() => {
    fetchAttendanceRecords();
  }, [user]);

  useEffect(() => {
    filterRecordsByDate();
  }, [attendanceRecords, selectedDate]);

  const fetchAttendanceRecords = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      const attendanceQuery = query(
        collection(db, 'attendanceRecords'),
        where('teacherId', '==', user.uid),
        orderBy('submittedAt', 'desc')
      );

      const snapshot = await getDocs(attendanceQuery);
      const records = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        submittedAt: doc.data().submittedAt.toDate()
      })) as AttendanceRecord[];

      setAttendanceRecords(records);
    } catch (error) {
      console.error('Error fetching attendance records:', error);
      addNotification('error', 'Failed to load attendance records.');
    } finally {
      setIsLoading(false);
    }
  };

  const filterRecordsByDate = () => {
    if (!selectedDate) {
      setFilteredRecords(attendanceRecords);
      return;
    }

    const filterDate = new Date(selectedDate);
    const filtered = attendanceRecords.filter(record => {
      const recordDate = new Date(record.submittedAt);
      return (
        recordDate.toDateString() === filterDate.toDateString()
      );
    });

    setFilteredRecords(filtered);
  };

  const exportToCSV = () => {
    if (filteredRecords.length === 0) {
      addNotification('warning', 'No records to export.');
      return;
    }

    const headers = ['Student ID', 'Student Name', 'Date', 'Time', 'Status', 'Class'];
    const csvContent = [
      headers.join(','),
      ...filteredRecords.map(record => [
        record.studentId,
        record.studentName,
        record.submittedAt.toLocaleDateString(),
        record.submittedAt.toLocaleTimeString(),
        record.status,
        record.className || 'N/A'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `attendance-${selectedDate || 'all'}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    addNotification('success', 'Attendance records exported successfully!');
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium';
    if (status === 'On-Time') {
      return `${baseClasses} bg-green-100 text-green-800`;
    } else {
      return `${baseClasses} bg-amber-100 text-amber-800`;
    }
  };

  const getStatusIcon = (status: string) => {
    if (status === 'On-Time') {
      return <CheckCircle className="w-4 h-4 text-green-600" />;
    } else {
      return <Clock className="w-4 h-4 text-amber-600" />;
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-4"></div>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-4 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4 sm:mb-0 flex items-center">
          <Users className="w-6 h-6 mr-2 text-blue-600" />
          Attendance Records
        </h2>
        
        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 w-full sm:w-auto">
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-gray-400" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {selectedDate && (
              <button
                onClick={() => setSelectedDate('')}
                className="text-gray-500 hover:text-gray-700"
                title="Clear filter"
              >
                <Filter className="w-4 h-4" />
              </button>
            )}
          </div>
          
          <button
            onClick={exportToCSV}
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200"
          >
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </button>
        </div>
      </div>

      {filteredRecords.length === 0 ? (
        <div className="text-center py-12">
          <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No attendance records found</h3>
          <p className="text-gray-500">
            {selectedDate ? 'No records found for the selected date.' : 'Students will appear here once they mark attendance.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Student Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date & Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Class
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredRecords.map((record) => (
                <tr key={record.id} className="hover:bg-gray-50 transition-colors duration-200">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{record.studentName}</div>
                      <div className="text-sm text-gray-500">ID: {record.studentId}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {record.submittedAt.toLocaleDateString()}
                    </div>
                    <div className="text-sm text-gray-500">
                      {record.submittedAt.toLocaleTimeString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {getStatusIcon(record.status)}
                      <span className={`ml-2 ${getStatusBadge(record.status)}`}>
                        {record.status}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {record.className || 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      
      {filteredRecords.length > 0 && (
        <div className="mt-4 text-sm text-gray-500 text-center">
          Showing {filteredRecords.length} record{filteredRecords.length !== 1 ? 's' : ''}
          {selectedDate && ` for ${new Date(selectedDate).toLocaleDateString()}`}
        </div>
      )}
    </div>
  );
};

export default AttendanceList;