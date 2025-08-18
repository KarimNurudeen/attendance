# Smart Attendance Manager

A modern web-based attendance management system built with React, TypeScript, and Firebase. This application provides a seamless way for teachers to generate attendance codes and track student participation in real-time.

## Features

### Core Functionality
- **Teacher Authentication** - Secure login using Firebase Auth
- **Dynamic Code Generation** - Generate random 6-digit attendance codes with 5-minute auto-expiry
- **Student Attendance Submission** - Simple interface for students to mark attendance
- **Real-time Attendance Tracking** - Live updates and attendance list viewing
- **Late vs On-Time Status** - Automatic status determination based on submission time

### Advanced Features
- **Date-filtered Records** - Filter attendance by specific dates
- **Student History Lookup** - Students can view their attendance history
- **CSV Export** - Download attendance records for external use
- **Auto-cleanup** - Expired codes are automatically managed
- **Toast Notifications** - User-friendly feedback system
- **Responsive Design** - Works seamlessly on desktop and mobile devices

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Backend**: Firebase (Auth, Firestore)
- **Routing**: React Router DOM
- **Icons**: Lucide React
- **Build Tool**: Vite

## Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd smart-attendance-manager
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Firebase Configuration**
   - Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
   - Enable Authentication (Email/Password)
   - Create a Firestore database
   - Copy your Firebase config and replace the placeholder in `src/firebase/config.ts`

4. **Firestore Collections Setup**
   The app will automatically create these collections:
   - `attendanceCodes` - Stores generated attendance codes
   - `attendanceRecords` - Stores student attendance submissions
   - `teachers` - Teacher profiles (optional)

5. **Start the development server**
   ```bash
   npm run dev
   ```

## Firebase Setup Instructions

1. **Authentication Setup**:
   - Go to Firebase Console → Authentication → Sign-in method
   - Enable "Email/Password" provider
   - Optionally disable email verification for testing

2. **Firestore Rules** (Development):
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       // Allow authenticated teachers to read/write their data
       match /attendanceCodes/{document} {
         allow read, write: if request.auth != null;
       }
       
       match /attendanceRecords/{document} {
         allow read, write: if request.auth != null;
       }
       
       // Allow students to write attendance records
       match /attendanceRecords/{document} {
         allow create: if true;
       }
     }
   }
   ```

## Usage Guide

### For Teachers
1. **Login** - Use the Teacher Login page with your email/password
2. **Generate Code** - Create a new 6-digit attendance code (expires in 5 minutes)
3. **Share Code** - Share the code with students (display on screen, write on board, etc.)
4. **Monitor Attendance** - View real-time attendance submissions
5. **Export Data** - Download attendance records as CSV files
6. **Filter Records** - View attendance by specific dates

### For Students
1. **Mark Attendance** - Visit the student page and enter:
   - Your full name
   - Your student ID
   - The 6-digit attendance code from your teacher
2. **View History** - Check your attendance history using your student ID

## Project Structure

```
src/
├── components/
│   ├── auth/           # Authentication components
│   ├── teacher/        # Teacher dashboard components
│   ├── student/        # Student interface components
│   ├── shared/         # Shared components (Layout, Notifications)
│   └── navigation/     # Navigation and routing
├── contexts/           # React contexts (Auth, Notifications)
├── firebase/           # Firebase configuration
├── types/             # TypeScript type definitions
└── utils/             # Utility functions
```

## Key Components

- **CodeGenerator** - Generates and manages attendance codes
- **AttendanceList** - Displays and manages attendance records
- **AttendanceSubmission** - Student interface for marking attendance
- **StudentHistory** - Student attendance history viewer
- **AuthContext** - Handles authentication state
- **NotificationContext** - Manages toast notifications

## Features in Detail

### Attendance Code System
- 6-digit random codes
- 5-minute expiration time
- Auto-cleanup of expired codes
- One active code per teacher at a time

### Status Determination
- **On-Time**: Submitted at or before class start time
- **Late**: Submitted after class start time

### Data Export
- CSV format with columns: Student ID, Name, Date, Time, Status, Class
- Filtered by selected date range
- Includes all necessary attendance information

## Security Features

- Firebase Authentication for teacher access
- Firestore security rules
- Code expiration system
- Duplicate submission prevention

## Mobile Responsiveness

The application is fully responsive and optimized for:
- Desktop computers
- Tablets
- Mobile phones
- Various screen sizes and orientations

## Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Adding New Features
1. Create components in appropriate directories
2. Add types in `src/types/index.ts`
3. Update Firebase rules if needed
4. Add proper error handling and notifications

## Troubleshooting

### Common Issues
1. **Firebase Connection Error**
   - Check your Firebase config in `src/firebase/config.ts`
   - Ensure Firestore and Auth are enabled

2. **Authentication Issues**
   - Verify Email/Password is enabled in Firebase Auth
   - Check browser console for specific errors

3. **Attendance Not Saving**
   - Check Firestore rules
   - Verify network connection
   - Check browser console for errors

### Browser Compatibility
- Chrome (recommended)
- Firefox
- Safari
- Edge

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add proper documentation
5. Test thoroughly
6. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).

## Support

For issues, questions, or contributions, please create an issue in the GitHub repository.