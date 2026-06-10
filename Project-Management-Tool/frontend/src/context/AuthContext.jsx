import React, { createContext, useState, useEffect } from 'react';
import API from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [userInfo, setUserInfo] = useState(null);
  const [usersList, setUsersList] = useState([]);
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

  const fetchUsersList = async () => {
    try {
      const { data } = await API.get('/api/auth/users');
      setUsersList(data);
    } catch (err) {
      console.error('Failed to fetch user list:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        userInfo,
        usersList,
        loading,
        login,
        register,
        logout,
        fetchUsersList,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
