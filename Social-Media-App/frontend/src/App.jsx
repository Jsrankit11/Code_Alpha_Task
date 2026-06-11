import React from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { SocketProvider } from './context/SocketContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import NetworkStatusIndicator from './components/NetworkStatusIndicator';
import ConnectivityManager from './components/ConnectivityManager';

import Landing from './pages/Landing';
import Feed from './pages/Feed';
import Profile from './pages/Profile';
import Search from './pages/Search';
import Login from './pages/Login';
import Register from './pages/Register';
import Messages from './pages/Messages';
import Reels from './pages/Reels';
import Stories from './pages/Stories';
import Communities from './pages/Communities';
import Gaming from './pages/Gaming';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <SocketProvider>
            <Router>
              <NetworkStatusIndicator />
              <ConnectivityManager />
              <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950">
                <Routes>
                  <Route path="/" element={<Landing />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />

                  <Route element={<ProtectedRoute />}>
                    <Route
                      element={
                        <>
                          <Navbar />
                          <div className="flex-1 flex flex-col">
                            <Outlet />
                          </div>
                        </>
                      }
                    >
                      <Route path="/home" element={<Feed />} />
                      <Route path="/search" element={<Search />} />
                      <Route path="/profile/:id" element={<Profile />} />
                      <Route path="/messages" element={<Messages />} />
                      <Route path="/reels" element={<Reels />} />
                      <Route path="/stories" element={<Stories />} />
                      <Route path="/communities" element={<Communities />} />
                      <Route path="/games" element={<Gaming />} />
                    </Route>
                    <Route path="/admin" element={<AdminDashboard />} />
                  </Route>
                </Routes>
              </div>
            </Router>
          </SocketProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
