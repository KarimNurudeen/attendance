import { Timestamp } from 'firebase/firestore';

export interface Teacher {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
}

export interface AttendanceCode {
  id: string;
  code: string;
  teacherId: string;
  createdAt: Timestamp;
  expiresAt: Timestamp;
  classStartTime: Timestamp;
  gracePeriodMinutes?: number;
  isActive: boolean;
  className?: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  teacherId: string;
  codeId: string;
  submittedAt: Timestamp;
  status: 'On-Time' | 'Late';
  className?: string;
}

export interface Student {
  id: string;
  studentId: string;
  name: string;
  email?: string;
}

export interface NotificationMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  timestamp: Date;
}