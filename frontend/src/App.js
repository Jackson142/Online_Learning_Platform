import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import Navbar from './components/layout/Navbar';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CoursesPage from './pages/CoursesPage';
import CourseDetailPage from './pages/CourseDetailPage';
import LearnPage from './pages/LearnPage';
import ProfilePage from './pages/ProfilePage';
import AdminDashboard from './pages/AdminDashboard';
import MyCoursesPage from './pages/MyCoursesPage';
import InstructorDashboard from './pages/InstructorDashboard';

const PrivateRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ display:'flex',alignItems:'center',justifyContent:'center',height:'100vh' }}><div className="skeleton" style={{ width:40, height:40, borderRadius:'50%' }} /></div>;
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role && !(role === 'INSTRUCTOR_OR_ADMIN' && (user.role === 'INSTRUCTOR' || user.role === 'ADMIN'))) {
    return <Navigate to="/" />;
  }
  return children;
};

const Layout = ({ children }) => (
  <>
    <Navbar />
    <main style={{ minHeight: 'calc(100vh - 70px)', paddingTop: '70px' }}>
      {children}
    </main>
  </>
);

function AppRoutes() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/courses/:id" element={<CourseDetailPage />} />
        <Route path="/learn/:courseId" element={<PrivateRoute><LearnPage /></PrivateRoute>} />
        <Route path="/my-courses" element={<PrivateRoute><MyCoursesPage /></PrivateRoute>} />
        <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
        <Route path="/admin" element={<PrivateRoute role="ADMIN"><AdminDashboard /></PrivateRoute>} />
        <Route path="/instructor" element={<PrivateRoute role="INSTRUCTOR_OR_ADMIN"><InstructorDashboard /></PrivateRoute>} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{
          style: { fontFamily: 'Plus Jakarta Sans', fontSize: 14, borderRadius: 10, border: '1.5px solid #e2e1f0' },
          success: { iconTheme: { primary: '#00b894', secondary: '#fff' } },
          error: { iconTheme: { primary: '#d63031', secondary: '#fff' } }
        }} />
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
