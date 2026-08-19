import React, { useEffect, useState, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Register from './components/Register';
import Login from './components/Login';
import ForgotPassword from './components/ForgotPassword';
import Profile from './components/Profile';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import Quiz from './components/Quiz';
import Leaderboard from './components/Leaderboard';
import AdminPanel from './components/AdminPanel';
import NotFound from './components/NotFound';
import api from './api';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('token'));
  const [currentUser, setCurrentUser] = useState(null);

  const handleLoginSuccess = useCallback(() => setIsLoggedIn(true), []);
  const handleLogout = useCallback(() => {
    localStorage.removeItem('token');
    setIsLoggedIn(false);
    setCurrentUser(null);
  }, []);

  // Keep state in sync if the token is cleared/set in another tab.
  useEffect(() => {
    const onStorage = () => setIsLoggedIn(!!localStorage.getItem('token'));
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Load the current user's profile whenever login state flips on, so
  // the navbar/routes know whether this is an admin account.
  useEffect(() => {
    if (!isLoggedIn) return;
    api
      .get('/profile')
      .then((res) => {
        if (res.data.success) setCurrentUser(res.data.user);
      })
      .catch(() => {});
  }, [isLoggedIn]);

  const isAdmin = !!currentUser?.isAdmin;
  const homeRoute = isAdmin ? '/admin' : '/dashboard';

  return (
    <Router>
      <Navbar isLoggedIn={isLoggedIn} onLogout={handleLogout} isAdmin={isAdmin} />
      <Routes>
        {/* Public routes */}
        <Route
          path="/register"
          element={isLoggedIn ? <Navigate to={homeRoute} /> : <Register />}
        />
        <Route
          path="/login"
          element={
            isLoggedIn ? (
              <Navigate to={homeRoute} />
            ) : (
              <Login onLoginSuccess={handleLoginSuccess} />
            )
          }
        />
        <Route
          path="/forgot-password"
          element={isLoggedIn ? <Navigate to={homeRoute} /> : <ForgotPassword />}
        />

        {/* Test-taking routes — off-limits to admin accounts, which only
            get score-facing views (Leaderboard + Admin panel). */}
        <Route
          path="/profile"
          element={
            !isLoggedIn ? <Navigate to="/login" /> : isAdmin ? <Navigate to="/admin" /> : <Profile onLogout={handleLogout} />
          }
        />
        <Route
          path="/dashboard"
          element={
            !isLoggedIn ? <Navigate to="/login" /> : isAdmin ? <Navigate to="/admin" /> : <Dashboard />
          }
        />
        <Route
          path="/quiz"
          element={
            !isLoggedIn ? <Navigate to="/login" /> : isAdmin ? <Navigate to="/admin" /> : <Quiz />
          }
        />

        {/* Score-facing routes — available to everyone logged in */}
        <Route path="/leaderboard" element={isLoggedIn ? <Leaderboard /> : <Navigate to="/login" />} />
        <Route
          path="/admin"
          element={
            !isLoggedIn ? (
              <Navigate to="/login" />
            ) : isAdmin ? (
              <AdminPanel />
            ) : (
              <Navigate to="/dashboard" />
            )
          }
        />

        {/* Default + fallback */}
        <Route path="/" element={<Navigate to={isLoggedIn ? homeRoute : '/login'} />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

export default App;
