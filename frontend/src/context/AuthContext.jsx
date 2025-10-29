import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userType, setUserType] = useState(null); // 'admin' or 'student'

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const response = await authAPI.verify();
        if (response.type === 'admin') {
          setUser(response.user);
          setUserType('admin');
        } else if (response.type === 'student') {
          setStudent(response.student);
          setUserType('student');
        }
      } catch (error) {
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  };

  const login = (token, userData, type) => {
    localStorage.setItem('token', token);
    if (type === 'admin') {
      setUser(userData);
      setUserType('admin');
    } else if (type === 'student') {
      setStudent(userData);
      setUserType('student');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setStudent(null);
    setUserType(null);
  };

  return (
    <AuthContext.Provider value={{ user, student, userType, loading, login, logout, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};