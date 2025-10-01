import React from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/Login';
import DashboardLayout from './components/Dashboard/DashboardLayout';
import { Toaster } from './components/ui/toaster';
import './App.css';

function AppContent() {
  const { user, isLoading, isAuthenticated } = useAuth();

  // Show loading spinner while checking session
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="App">
      {isAuthenticated && user ? (
        <DashboardLayout user={user} />
      ) : (
        <Login />
      )}
      <Toaster />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;