import React, { useState, useEffect } from 'react';
import { History, Calendar, Search, Clock, CheckCircle, User, Filter, Download } from 'lucide-react';
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useNotifications } from '../../contexts/NotificationContext';
import { AttendanceRecord } from '../../types';

const StudentHistory: React.FC = () => {
  const [studentId, setStudentId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [attendanceHistory, setAttendanceHistory] = useState<AttendanceRecord[]>([]);
  const [filteredHistory, setFilteredHistory] = useState<AttendanceRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  const { addNotification } = useNotifications();

  // Filter records based on date and status
  useEffect(() => {
    let filtered = attendanceHistory;

    // Filter by date
    if (selectedDate) {
      const filterDate = new Date(selectedDate);
      filtered = filtered.filter(record => {
        const recordDate = new Date(record.submittedAt);
        return recordDate.toDateString() === filterDate.toDateString();
      });
    }

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(record => record.status === statusFilter);
    }

    setFilteredHistory(filtered);
  }, [attendanceHistory, selectedDate, statusFilter]);

  const searchHistory = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!searchQuery.trim()) {
      addNotification('error', 'Please enter your Student ID.');
      return;
    }

    setIsLoading(true);
    setStudentId(searchQuery.trim());

    try {
      const historyQuery = query(
        collection(db, 'attendanceRecords'),
        where('studentId', '==', searchQuery.trim()),
        orderBy('submittedAt', 'desc')
      );

      const snapshot = await getDocs(historyQuery);
      const records = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        submittedAt: doc.data().submittedAt.toDate()
      })) as AttendanceRecord[];

      setAttendanceHistory(records);
      setHasSearched(true);
      
      if (records.length === 0) {
        addNotification('info', 'No attendance records found for this Student ID.');
      } else {
        addNotification('success', `Found ${records.length} attendance record${records.length !== 1 ? 's' : ''}.`);
      }
    } catch (error: any) {
      console.error('Error fetching student history:', error);
      // Log specific Firebase error details
      if (error.code) {
        console.error(`Firebase Error Code: ${error.code}`);
      }
      if (error.message) {
        console.error(`Firebase Error Message: ${error.message}`);
      }
      addNotification('error', 'Failed to load attendance history. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const exportToCSV = () => {
    if (filteredHistory.length === 0) {
      addNotification('warning', 'No records to export.');
      return;
    }

    const headers = ['Date', 'Time', 'Class', 'Status'];
    const csvContent = [
      headers.join(','),
      ...filteredHistory.map(record => [
        record.submittedAt.toLocaleDateString(),
        record.submittedAt.toLocaleTimeString(),
        record.className || 'N/A',
        record.status
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `attendance-history-${studentId}-${selectedDate || 'all'}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    addNotification('success', 'Attendance history exported successfully!');
  };

  const clearFilters = () => {
    setSelectedDate('');
    setStatusFilter('all');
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

  const calculateStats = () => {
    if (attendanceHistory.length === 0) return null;

    const onTimeCount = attendanceHistory.filter(record => record.status === 'On-Time').length;
    const lateCount = attendanceHistory.filter(record => record.status === 'Late').length;
    const onTimePercentage = Math.round((onTimeCount / attendanceHistory.length) * 100);

    return {
      total: attendanceHistory.length,
      onTime: onTimeCount,
      late: lateCount,
      onTimePercentage
    };
  };

  const stats = calculateStats();

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <History className="mx-auto w-12 h-12 text-purple-600 mb-4" />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Student Attendance History</h1>
          <p className="text-gray-600">View your attendance records and track your participation</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <form onSubmit={searchHistory} className="space-y-4">
            <div>
              <label htmlFor="searchStudentId" className="block text-sm font-medium text-gray-700 mb-2">
                Student ID
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="searchStudentId"
                  type="text"
                  required
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors duration-200"
                  placeholder="Enter your Student ID"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center items-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
              ) : (
                <Search className="w-5 h-5 mr-2" />
              )}
              {isLoading ? 'Searching...' : 'Search History'}
            </button>
          </form>
        </div>

        {stats && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Attendance Statistics</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg text-center">
                <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
                <div className="text-sm text-blue-700">Total Sessions</div>
              </div>
              <div className="bg-green-50 p-4 rounded-lg text-center">
                <div className="text-2xl font-bold text-green-600">{stats.onTime}</div>
                <div className="text-sm text-green-700">On-Time</div>
              </div>
              <div className="bg-amber-50 p-4 rounded-lg text-center">
                <div className="text-2xl font-bold text-amber-600">{stats.late}</div>
                <div className="text-sm text-amber-700">Late</div>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg text-center">
                <div className="text-2xl font-bold text-purple-600">{stats.onTimePercentage}%</div>
                <div className="text-sm text-purple-700">On-Time Rate</div>
              </div>
            </div>
          </div>
        )}

        {hasSearched && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4 sm:mb-0 flex items-center">
                <Calendar className="w-5 h-5 mr-2 text-purple-600" />
                Attendance History {studentId && `for ${studentId}`}
              </h2>
              
              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 w-full sm:w-auto">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5 text-gray-400" />
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
                
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="all">All Status</option>
                  <option value="On-Time">On-Time</option>
                  <option value="Late">Late</option>
                </select>
                
                {(selectedDate || statusFilter !== 'all') && (
                  <button
                    onClick={clearFilters}
                    className="text-gray-500 hover:text-gray-700"
                    title="Clear filters"
                  >
                    <Filter className="w-4 h-4" />
                  </button>
                )}
                
                <button
                  onClick={exportToCSV}
                  className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export CSV
                </button>
              </div>
            </div>

            {attendanceHistory.length === 0 ? (
              <div className="text-center py-12">
                <History className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No attendance records found</h3>
                <p className="text-gray-500">
                  No attendance records were found for this Student ID.
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date & Time
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Class
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredHistory.map((record) => (
                        <tr key={record.id} className="hover:bg-gray-50 transition-colors duration-200">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {record.submittedAt.toLocaleDateString()}
                            </div>
                            <div className="text-sm text-gray-500">
                              {record.submittedAt.toLocaleTimeString()}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {record.className || 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              {getStatusIcon(record.status)}
                              <span className={`ml-2 ${getStatusBadge(record.status)}`}>
                                {record.status}
                              </span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                {filteredHistory.length > 0 && (
                  <div className="mt-4 text-sm text-gray-500 text-center">
                    Showing {filteredHistory.length} of {attendanceHistory.length} record{filteredHistory.length !== 1 ? 's' : ''}
                    {(selectedDate || statusFilter !== 'all') && ' (filtered)'}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentHistory;