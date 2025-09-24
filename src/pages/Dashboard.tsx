import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';

const Dashboard: React.FC = () => {
  const { user } = useAuthStore();

  // Redirect based on user role to their specific dashboard
  if (user?.role === 'student') {
    return <Navigate to="/student/dashboard" replace />;
  }
  
  if (user?.role === 'teacher') {
    return <Navigate to="/teacher/dashboard" replace />;
  }
  
  if (user?.role === 'admin') {
    return <Navigate to="/admin/dashboard" replace />;
  }

  // Fallback for unknown roles or no user
  return <Navigate to="/login" replace />;
};

export default Dashboard;
