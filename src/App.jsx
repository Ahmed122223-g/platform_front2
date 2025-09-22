import React, { Suspense, useEffect } from 'react'; 
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import SubmissionsPage from './pages/teacher/SubmissionsPage'; 

const LoginPage = React.lazy(() => import('./pages/LoginPage'));
const StudentDashboard = React.lazy(() => import('./pages/student/StudentDashboard'));
const TeacherDashboard = React.lazy(() => import('./pages/teacher/TeacherDashboard'));
const CourseDetails = React.lazy(() => import('./pages/student/CourseDetails'));
const CourseContent = React.lazy(() => import('./pages/student/CourseContent'));
const CourseEditor = React.lazy(() => import('./pages/teacher/CourseEditor')); 
const CourseStats = React.lazy(() => import('./pages/teacher/CourseStats'));   
const StudentDetailsPage = React.lazy(() => import('./pages/teacher/StudentDetailsPage'));
const PaymentPage = React.lazy(() => import('./pages/PaymentPage'));
const ExamPage = React.lazy(() => import('./pages/student/ExamPage'));
const FilePlayer = React.lazy(() => import('./pages/student/FilePlayer'));

function App() {
  
    useEffect(() => {
    const handleContextmenu = e => {
      e.preventDefault();
    };
    document.addEventListener('contextmenu', handleContextmenu);
    return () => {
      document.removeEventListener('contextmenu', handleContextmenu);
    };
  }, []);

  return (
    <Suspense fallback={<div className="flex justify-center items-center h-screen"><p>جاري تحميل الصفحة...</p></div>}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route path="/student/dashboard" element={<ProtectedRoute allowedRoles={['student']}><StudentDashboard /></ProtectedRoute>} />
        <Route path="/course/:courseId" element={<ProtectedRoute allowedRoles={['student']}><CourseDetails /></ProtectedRoute>} />
        <Route path="/course/:courseId/content" element={<ProtectedRoute allowedRoles={['student']}><CourseContent /></ProtectedRoute>} />
        <Route path="/course/:courseId/exam" element={<ProtectedRoute allowedRoles={['student']}><ExamPage /></ProtectedRoute>} />
        <Route path="/payment/:courseId" element={<ProtectedRoute allowedRoles={['student']}><PaymentPage /></ProtectedRoute>} />
        
        <Route path="/teacher/dashboard" element={<ProtectedRoute allowedRoles={['teacher']}><TeacherDashboard /></ProtectedRoute>} />
        <Route path="/teacher/course/:courseId/edit" element={<ProtectedRoute allowedRoles={['teacher']}><CourseEditor /></ProtectedRoute>} />
        <Route path="/teacher/course/:courseId/stats" element={<ProtectedRoute allowedRoles={['teacher']}><CourseStats /></ProtectedRoute>} />
        <Route path="/teacher/student/:studentId" element={<ProtectedRoute allowedRoles={['teacher']}><StudentDetailsPage /></ProtectedRoute>} />

        <Route path="/course/:courseId/file/:fileId" element={<ProtectedRoute allowedRoles={['student', 'teacher']}><FilePlayer /></ProtectedRoute>} />
        <Route path="/teacher/course/:courseId/submissions" element={<ProtectedRoute allowedRoles={['teacher']}><SubmissionsPage /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;