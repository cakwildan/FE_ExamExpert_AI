import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from './stores/authStore';
import Layout from './components/Layout';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import UserProfile from './pages/UserProfile';
import LandingPage from './pages/LandingPage';
import TestingDebug from './pages/TestingDebug';

// Teacher Pages
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import GenerateQuestions from './pages/teacher/GenerateQuestions';
import TeacherRegister from './pages/teacher/TeacherRegister';
import TeacherRegistrationSuccess from './pages/teacher/TeacherRegistrationSuccess';
import TeacherStatus from './pages/teacher/TeacherStatus';
import MyQuizzes from './pages/teacher/MyQuizzes';
import MyQuestions from './pages/teacher/MyQuestions';
import CreateQuiz from './pages/teacher/CreateQuiz';
import TeacherQuizResults from './pages/teacher/TeacherQuizResults';
import EditQuiz from './pages/teacher/EditQuiz';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import TeacherApprovals from './pages/admin/TeacherApprovals';
import UserManagement from './pages/admin/UserManagement';
import AdminStatistics from './pages/admin/AdminStatistics';
import QuestionStatisticsPage from './pages/admin/QuestionStatistics';

// Student Pages
import JoinQuiz from './pages/student/JoinQuiz';
import StudentDashboard from './pages/student/StudentDashboard';
import TakeQuiz from './pages/student/TakeQuiz';
import QuizResults from './pages/student/QuizResults';
import QuizHistory from './pages/student/QuizHistory';
import AvailableQuizzes from './pages/student/AvailableQuizzes';

// Protected Route Component
interface ProtectedRouteProps {
  children: React.ReactNode;
  roles?: string[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, roles }) => {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check if teacher has pending status - redirect to status page
  if (user?.role === 'teacher' && user?.status === 'pending') {
    return <Navigate to="/teacher/status" replace />;
  }

  if (roles && user && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

// Public Route Component (redirect if authenticated)
interface PublicRouteProps {
  children: React.ReactNode;
}

const PublicRoute: React.FC<PublicRouteProps> = ({ children }) => {
  const { isAuthenticated } = useAuthStore();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

// Create a QueryClient instance for React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  const { checkAuth } = useAuthStore();

  useEffect(() => {
    // Check authentication status on app load
    checkAuth();
  }, [checkAuth]);

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Routes>
          <Route path="/" element={<Layout />}>
            {/* Public Routes */}
            <Route
              index
              element={
                <PublicRoute>
                  <LandingPage />
                </PublicRoute>
              }
            />
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicRoute>
                  <Register />
                </PublicRoute>
              }
            />
            <Route
              path="/teacher/register"
              element={
                <PublicRoute>
                  <TeacherRegister />
                </PublicRoute>
              }
            />
            <Route
              path="/teacher/register-success"
              element={
                <PublicRoute>
                  <TeacherRegistrationSuccess />
                </PublicRoute>
              }
            />

            {/* Public Teacher Status Route */}
            <Route
              path="/teacher/status"
              element={<TeacherStatus />}
            />

            {/* Protected Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            {/* Admin Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute roles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/teacher-approvals"
              element={
                <ProtectedRoute roles={['admin']}>
                  <TeacherApprovals />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute roles={['admin']}>
                  <UserManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/statistics"
              element={
                <ProtectedRoute roles={['admin']}>
                  <AdminStatistics />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/question-statistics"
              element={
                <ProtectedRoute roles={['admin']}>
                  <QuestionStatisticsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/testing"
              element={
                <ProtectedRoute roles={['admin']}>
                  <TestingDebug />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/*"
              element={
                <ProtectedRoute roles={['admin']}>
                  <div className="text-center py-20">
                    <h1 className="text-4xl font-black uppercase">Admin Panel</h1>
                    <p className="text-lg font-bold mt-4">Admin features coming soon...</p>
                  </div>
                </ProtectedRoute>
              }
            />

            {/* Teacher Routes */}
            <Route
              path="/teacher/dashboard"
              element={
                <ProtectedRoute roles={['teacher', 'admin']}>
                  <TeacherDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/teacher/generate-questions"
              element={
                <ProtectedRoute roles={['teacher', 'admin']}>
                  <GenerateQuestions />
                </ProtectedRoute>
              }
            />
            <Route
              path="/teacher/questions"
              element={
                <ProtectedRoute roles={['teacher', 'admin']}>
                  <MyQuestions />
                </ProtectedRoute>
              }
            />
            <Route
              path="/teacher/quiz-management"
              element={
                <ProtectedRoute roles={['teacher', 'admin']}>
                  <MyQuizzes />
                </ProtectedRoute>
              }
            />
            <Route
              path="/teacher/create-quiz"
              element={
                <ProtectedRoute roles={['teacher', 'admin']}>
                  <CreateQuiz />
                </ProtectedRoute>
              }
            />
            <Route
              path="/teacher/quiz/:id/results"
              element={
                <ProtectedRoute roles={['teacher', 'admin']}>
                  <TeacherQuizResults />
                </ProtectedRoute>
              }
            />
            <Route
              path="/teacher/quiz-results/:quizId"
              element={
                <ProtectedRoute roles={['teacher', 'admin']}>
                  <TeacherQuizResults />
                </ProtectedRoute>
              }
            />
            <Route
              path="/teacher/quiz/:id/edit"
              element={
                <ProtectedRoute roles={['teacher', 'admin']}>
                  <EditQuiz />
                </ProtectedRoute>
              }
            />
            <Route
              path="/teacher/*"
              element={
                <ProtectedRoute roles={['teacher', 'admin']}>
                  <div className="text-center py-20">
                    <h1 className="text-4xl font-black uppercase">Teacher Panel</h1>
                    <p className="text-lg font-bold mt-4">More teacher features coming soon...</p>
                  </div>
                </ProtectedRoute>
              }
            />

            {/* Student Routes */}
            <Route
              path="/student/dashboard"
              element={
                <ProtectedRoute roles={['student']}>
                  <StudentDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/join-quiz"
              element={
                <ProtectedRoute roles={['student']}>
                  <JoinQuiz />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/quizzes"
              element={
                <ProtectedRoute roles={['student']}>
                  <AvailableQuizzes />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/quiz/:quizId"
              element={
                <ProtectedRoute roles={['student']}>
                  <TakeQuiz />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/quiz-results/:quizId"
              element={
                <ProtectedRoute roles={['student']}>
                  <QuizResults />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/history"
              element={
                <ProtectedRoute roles={['student']}>
                  <QuizHistory />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/*"
              element={
                <ProtectedRoute roles={['student']}>
                  <div className="text-center py-20">
                    <h1 className="text-4xl font-black uppercase">Student Panel</h1>
                    <p className="text-lg font-bold mt-4">Student features coming soon...</p>
                  </div>
                </ProtectedRoute>
              }
            />

            {/* Profile Route */}
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <UserProfile />
                </ProtectedRoute>
              }
            />

            {/* Settings Route */}
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <div className="text-center py-20">
                    <h1 className="text-4xl font-black uppercase">Settings</h1>
                    <p className="text-lg font-bold mt-4">Settings page coming soon...</p>
                  </div>
                </ProtectedRoute>
              }
            />

            {/* Catch all route */}
            <Route
              path="*"
              element={
                <div className="min-h-screen bg-pattern-grid flex items-center justify-center">
                  <div className="text-center">
                    <h1 className="text-6xl font-black uppercase text-shadow-brutalist mb-4">
                      404
                    </h1>
                    <p className="text-2xl font-bold mb-8">
                      Page Not Found
                    </p>
                    <a href="/" className="btn-brutalist">GO HOME</a>
                  </div>
                </div>
              }
            />
          </Route>
        </Routes>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
