import React, { createContext, useContext, useState, useEffect } from 'react';
import API from '../services/api';

export const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [userInfo, setUserInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('userInfo');
    if (stored) {
      setUserInfo(JSON.parse(stored));
    }
    setLoading(false);
  }, []);

  const login = async (emailOrUsername, password) => {
    const { data } = await API.post('/api/auth/login', { emailOrUsername, password });
    setUserInfo(data);
    localStorage.setItem('userInfo', JSON.stringify(data));
    return data;
  };

  const register = async (username, email, password) => {
    const { data } = await API.post('/api/auth/register', { username, email, password });
    setUserInfo(data);
    localStorage.setItem('userInfo', JSON.stringify(data));
    return data;
  };

  const logout = () => {
    setUserInfo(null);
    localStorage.removeItem('userInfo');
  };

  const updateProfile = async (bio, avatar) => {
    const { data } = await API.put('/api/users/profile', { bio, avatar });
    setUserInfo((prev) => {
      const updated = { ...prev, bio: data.bio, avatar: data.avatar };
      localStorage.setItem('userInfo', JSON.stringify(updated));
      return updated;
    });
    return data;
  };

  return (
    <AuthContext.Provider
      value={{
        userInfo,
        loading,
        login,
        register,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
