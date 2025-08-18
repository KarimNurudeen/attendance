import React, { useState } from 'react';
import { CheckCircle, User, Hash, Clock } from 'lucide-react';
import { collection, query, where, getDocs, addDoc, Timestamp } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useNotifications } from '../../contexts/NotificationContext';
import { AttendanceCode, AttendanceRecord } from '../../types';

const AttendanceSubmission: React.FC = () => {
  const [studentId, setStudentId] = useState('');
  const [studentName, setStudentName] = useState('');
  const [attendanceCode, setAttendanceCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { addNotification } = useNotifications();

  const submitAttendance = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!studentId.trim() || !studentName.trim() || !attendanceCode.trim()) {
      addNotification('error', 'Please fill in all fields.');
      return;
    }

    setIsSubmitting(true);

    try {
      // Find the active attendance code
      const codeQuery = query(
        collection(db, 'attendanceCodes'),
        where('code', '==', attendanceCode.trim()),
        where('isActive', '==', true)
      );

      const codeSnapshot = await getDocs(codeQuery);

      if (codeSnapshot.empty) {
        addNotification('error', 'Invalid or expired attendance code.');
        setIsSubmitting(false);
        return;
      }

      const codeDoc = codeSnapshot.docs[0];
      const codeData = { id: codeDoc.id, ...codeDoc.data() } as AttendanceCode;

      // Check if code has expired
      if (codeData.expiresAt.toDate() < new Date()) {
        addNotification('error', 'This attendance code has expired.');
        setIsSubmitting(false);
        return;
      }

      // Check if student has already marked attendance for this code
      const existingAttendanceQuery = query(
        collection(db, 'attendanceRecords'),
        where('studentId', '==', studentId.trim()),
        where('codeId', '==', codeData.id)
      );

      const existingAttendance = await getDocs(existingAttendanceQuery);

      if (!existingAttendance.empty) {
        addNotification('warning', 'You have already marked attendance for this session.');
        setIsSubmitting(false);
        return;
      }

      // Determine if student is late or on-time
      const submissionTime = new Date();
      const classStartTime = codeData.classStartTime.toDate();

      // Get grace period (default to 5 minutes if not specified)
      const gracePeriodMinutes = codeData.gracePeriodMinutes || 5;
      const gracePeriodEnd = new Date(classStartTime.getTime() + gracePeriodMinutes * 60 * 1000);

      const status = submissionTime <= gracePeriodEnd ? 'On-Time' : 'Late';

      // Create attendance record
      const attendanceRecord: Omit<AttendanceRecord, 'id'> = {
        studentId: studentId.trim(),
        studentName: studentName.trim(),
        teacherId: codeData.teacherId,
        codeId: codeData.id,
        submittedAt: Timestamp.fromDate(submissionTime),
        status,
      };

      // Conditionally add className if it's not undefined
      if (codeData.className !== undefined) {
        attendanceRecord.className = codeData.className;
      }

      await addDoc(collection(db, 'attendanceRecords'), attendanceRecord);

      addNotification('success', `Attendance marked successfully! Status: ${status}`);

      // Clear the form
      setStudentId('');
      setStudentName('');
      setAttendanceCode('');

    } catch (error: any) { // Explicitly type error as any for now
      console.error('Error submitting attendance:', error);
      // Log the specific Firebase error code and message if available
      if (error.code) {
        console.error(`Firebase Error Code: ${error.code}`);
      }
      if (error.message) {
        console.error(`Firebase Error Message: ${error.message}`);
      }
      addNotification('error', error.message || 'Failed to mark attendance. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="text-center">
            <CheckCircle className="mx-auto w-12 h-12 text-green-600 mb-4" />
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Mark Attendance</h2>
            <p className="text-gray-600">Enter your details and attendance code</p>
          </div>

          <form className="mt-8 space-y-6" onSubmit={submitAttendance}>
            <div>
              <label htmlFor="studentName" className="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="studentName"
                  name="studentName"
                  type="text"
                  required
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors duration-200"
                  placeholder="Enter your full name"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label htmlFor="studentId" className="block text-sm font-medium text-gray-700 mb-2">
                Student ID
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Hash className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="studentId"
                  name="studentId"
                  type="text"
                  required
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors duration-200"
                  placeholder="Enter your student ID"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label htmlFor="attendanceCode" className="block text-sm font-medium text-gray-700 mb-2">
                Attendance Code
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Clock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="attendanceCode"
                  name="attendanceCode"
                  type="text"
                  required
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors duration-200"
                  placeholder="Enter 6-digit code"
                  value={attendanceCode}
                  onChange={(e) => setAttendanceCode(e.target.value)}
                  maxLength={6}
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5 mr-2" />
                    Mark Attendance
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Make sure to submit before the code expires!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendanceSubmission;