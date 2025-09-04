// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Layout Components
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';

// Page Components
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import LostItemsPage from './pages/LostItemsPage';
import FoundItemsPage from './pages/FoundItemsPage';
import ItemDetailPage from './pages/ItemDetailPage';
import MyItemsPage from './pages/MyItemsPage';
import ClaimsPage from './pages/ClaimsPage';
import ProfilePage from './pages/ProfilePage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import NotFoundPage from './pages/NotFoundPage';


// Loading Component
import LoadingSpinner from './components/ui/LoadingSpinner';
import CreateLostItemPage from './pages/CreateLostItemPage';
import CreateFoundItemPage from './pages/CreateFoundItemPage';


// Create a client for React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

// Protected Route Component
const ProtectedRoute = ({ children, requireAuth = true, roles = [] }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (requireAuth && !isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!requireAuth && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  if (roles.length > 0 && !roles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// App Routes Component
const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<HomePage />} />
      
      {/* Auth Routes - only accessible when not logged in */}
      <Route
        path="/login"
        element={
          <ProtectedRoute requireAuth={false}>
            <AuthLayout>
              <LoginPage />
            </AuthLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/register"
        element={
          <ProtectedRoute requireAuth={false}>
            <AuthLayout>
              <RegisterPage />
            </AuthLayout>
          </ProtectedRoute>
        }
      />

      {/* Protected Routes - require authentication */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <MainLayout>
              <DashboardPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/lost-items"
        element={
          <ProtectedRoute>
            <MainLayout>
              <LostItemsPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/found-items"
        element={
          <ProtectedRoute>
            <MainLayout>
              <FoundItemsPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/found-items/create"
        element={
          <ProtectedRoute>
            <MainLayout>
              <CreateFoundItemPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/items/:type/:id"
        element={
          <ProtectedRoute>
            <MainLayout>
              <ItemDetailPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/my-items"
        element={
          <ProtectedRoute>
            <MainLayout>
              <MyItemsPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/claims"
        element={
          <ProtectedRoute>
            <MainLayout>
              <ClaimsPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />


      <Route
        path="/lost-items/create"
        element={
          <ProtectedRoute>
            <MainLayout>
              <CreateLostItemPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />



      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <MainLayout>
              <ProfilePage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      {/* Admin Routes - require admin or staff role */}
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute roles={['admin', 'staff']}>
            <MainLayout>
              <AdminDashboardPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />
      {/* create routes */}
         <Route
        path="/lost-items/create"
        element={
          <ProtectedRoute>
            <MainLayout>
              <CreateLostItemPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/found-items/create"
        element={
          <ProtectedRoute>
            <MainLayout>
              <CreateFoundItemPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/lost-items/:id/edit"
        element={
          <ProtectedRoute>
            <MainLayout>
              <CreateLostItemPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/found-items/:id/edit"
        element={
          <ProtectedRoute>
            <MainLayout>
              <CreateFoundItemPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      {/* 404 Page */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

// Main App Component
const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <div className="App">
            <AppRoutes />
            
            {/* Toast Notifications */}
            <Toaster
              position="top-right"a
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#363636',
                  color: '#fff',
                },
                success: {
                  style: {
                    background: '#10b981',
                  },
                },
                error: {
                  style: {
                    background: '#ef4444',
                  },
                },
              }}
            />
          </div>
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;