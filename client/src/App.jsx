import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard/Dashboard';
import Dojo from './pages/Dojo';
import CodingIDE from './pages/CodingIDE';
import OnlineExam from './pages/OnlineExam';
import Books from './pages/Books';
import Leaves from './pages/Leaves';

// Protected Route wrapper
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? children : <Navigate to="/" replace />;
};

// Layout wrapper that adds Navbar (used for standard dashboards/library/leaves)
const StandardLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-dark-950 flex flex-col">
      <Navbar />
      <main className="flex-1 overflow-x-hidden">
        {children}
      </main>
    </div>
  );
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      {/* Pages with standard navbar layout */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <StandardLayout>
              <Dashboard />
            </StandardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/dojo"
        element={
          <ProtectedRoute>
            <StandardLayout>
              <Dojo />
            </StandardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/books"
        element={
          <ProtectedRoute>
            <StandardLayout>
              <Books />
            </StandardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/leaves"
        element={
          <ProtectedRoute>
            <StandardLayout>
              <Leaves />
            </StandardLayout>
          </ProtectedRoute>
        }
      />

      {/* Full-screen dedicated portals (IDE and Timed Exam) */}
      <Route
        path="/ide/:problemId"
        element={
          <ProtectedRoute>
            <CodingIDE />
          </ProtectedRoute>
        }
      />
      <Route
        path="/exam/:examId"
        element={
          <ProtectedRoute>
            <OnlineExam />
          </ProtectedRoute>
        }
      />

      {/* Catch-all fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}
