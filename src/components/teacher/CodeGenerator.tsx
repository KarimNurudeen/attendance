import React, { useState, useEffect } from 'react';
import { RefreshCw, Clock, Copy, BookOpen, Calendar } from 'lucide-react';
import { collection, addDoc, query, where, getDocs, updateDoc, doc, Timestamp } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import { AttendanceCode } from '../../types';

const CodeGenerator: React.FC = () => {
  const [currentCode, setCurrentCode] = useState<AttendanceCode | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [className, setClassName] = useState('');
  const [classStartTime, setClassStartTime] = useState<string>('');
  const [gracePeriod, setGracePeriod] = useState<number>(5); // Default 5 minutes grace period
  const [isGenerating, setIsGenerating] = useState(false);

  const { user } = useAuth();
  const { addNotification } = useNotifications();

  // Generate random 6-digit code
  const generateRandomCode = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
  };

  // Auto-cleanup expired codes
  useEffect(() => {
    const cleanupExpiredCodes = async () => {
      if (!user) return;

      try {
        const codesQuery = query(
          collection(db, 'attendanceCodes'),
          where('teacherId', '==', user.uid),
          where('isActive', '==', true)
        );

        const snapshot = await getDocs(codesQuery);
        const now = new Date();

        snapshot.docs.forEach(async (docSnapshot) => {
          const codeData = docSnapshot.data() as AttendanceCode;
          if (codeData.expiresAt.toDate() < now) {
            await updateDoc(doc(db, 'attendanceCodes', docSnapshot.id), {
              isActive: false
            });
          }
        });
      } catch (error) {
        console.error('Error cleaning up codes:', error);
      }
    };

    const interval = setInterval(cleanupExpiredCodes, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, [user]);

  // Timer countdown
  useEffect(() => {
    if (!currentCode || timeRemaining <= 0) return;

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          setCurrentCode(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [currentCode, timeRemaining]);

  const generateCode = async () => {
    if (!user) return;

    setIsGenerating(true);

    try {
      // Deactivate any existing active codes
      const existingCodesQuery = query(
        collection(db, 'attendanceCodes'),
        where('teacherId', '==', user.uid),
        where('isActive', '==', true)
      );

      const existingCodes = await getDocs(existingCodesQuery);
      await Promise.all(
        existingCodes.docs.map(docSnapshot =>
          updateDoc(doc(db, 'attendanceCodes', docSnapshot.id), { isActive: false })
        )
      );

      // Generate new code
      const code = generateRandomCode();
      const now = new Date();
      const expiresAt = new Date(now.getTime() + 5 * 60 * 1000); // 5 minutes from now

      // Set class start time - if not specified, use current time
      let actualClassStartTime: Date;
      if (classStartTime) {
        actualClassStartTime = new Date(classStartTime);
      } else {
        actualClassStartTime = now;
      }

      const newCode: Omit<AttendanceCode, 'id'> = {
        code,
        teacherId: user.uid,
        createdAt: Timestamp.fromDate(now),
        expiresAt: Timestamp.fromDate(expiresAt),
        classStartTime: Timestamp.fromDate(actualClassStartTime),
        gracePeriodMinutes: gracePeriod,
        isActive: true,
      };

      // Conditionally add className if it's not empty
      if (className.trim()) {
        newCode.className = className.trim();
      }

      const docRef = await addDoc(collection(db, 'attendanceCodes'), newCode);

      const codeWithId: AttendanceCode = {
        ...newCode,
        id: docRef.id
      };

      setCurrentCode(codeWithId);
      setTimeRemaining(300); // 5 minutes in seconds
      addNotification('success', 'New attendance code generated successfully!');

    } catch (error: any) { // Explicitly type error as any for now
      console.error('Error generating code:', error);
      // Log the specific Firebase error code and message if available
      if (error.code) {
        console.error(`Firebase Error Code: ${error.code}`);
      }
      if (error.message) {
        console.error(`Firebase Error Message: ${error.message}`);
      }
      addNotification('error', error.message || 'Failed to generate attendance code. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    if (currentCode) {
      navigator.clipboard.writeText(currentCode.code);
      addNotification('info', 'Code copied to clipboard!');
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
        <RefreshCw className="w-6 h-6 mr-2 text-blue-600" />
        Generate Attendance Code
      </h2>

      <div className="space-y-4">
        <div>
          <label htmlFor="className" className="block text-sm font-medium text-gray-700 mb-2">
            Class Name (Optional)
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <BookOpen className="h-5 w-5 text-gray-400" />
            </div>
            <input
              id="className"
              type="text"
              placeholder="e.g., Mathematics 101"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              className="block w-full pl-10 pr-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
            />
          </div>
        </div>

        <div>
          <label htmlFor="classStartTime" className="block text-sm font-medium text-gray-700 mb-2">
            Class Start Time (Optional)
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Calendar className="h-5 w-5 text-gray-400" />
            </div>
            <input
              id="classStartTime"
              type="datetime-local"
              value={classStartTime}
              onChange={(e) => setClassStartTime(e.target.value)}
              className="block w-full pl-10 pr-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Leave empty to use current time as class start time
          </p>
        </div>

        <div>
          <label htmlFor="gracePeriod" className="block text-sm font-medium text-gray-700 mb-2">
            Grace Period (minutes)
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Clock className="h-5 w-5 text-gray-400" />
            </div>
            <input
              id="gracePeriod"
              type="number"
              min="0"
              max="30"
              value={gracePeriod}
              onChange={(e) => setGracePeriod(parseInt(e.target.value) || 0)}
              className="block w-full pl-10 pr-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Students can be marked as "On-Time" within this many minutes after class start time
          </p>
        </div>

        <button
          onClick={generateCode}
          disabled={isGenerating}
          className="w-full flex justify-center items-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
        >
          {isGenerating ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
          ) : (
            <RefreshCw className="w-5 h-5 mr-2" />
          )}
          {isGenerating ? 'Generating...' : 'Generate New Code'}
        </button>

        {currentCode && (
          <div className="mt-6 p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">Active Attendance Code</h3>
              {currentCode.className && (
                <p className="text-sm text-blue-700 mb-2">Class: {currentCode.className}</p>
              )}

              <div className="flex items-center justify-center space-x-2 mb-3">
                <span className="text-3xl font-mono font-bold text-blue-900 bg-white px-4 py-2 rounded-lg border-2 border-blue-300">
                  {currentCode.code}
                </span>
                <button
                  onClick={copyToClipboard}
                  className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded-lg transition-colors duration-200"
                  title="Copy code"
                >
                  <Copy className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center justify-center text-blue-700">
                <Clock className="w-4 h-4 mr-1" />
                <span className="text-sm font-medium">
                  Expires in: {formatTime(timeRemaining)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CodeGenerator;