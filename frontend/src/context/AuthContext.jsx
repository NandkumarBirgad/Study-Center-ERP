import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useMemo,
} from 'react';
import { authAPI } from '../api';

const AuthContext = createContext(null);

const roleDefaultRoutes = {
  ADMIN: '/super/dashboard',
  CENTER_ADMIN: '/center/dashboard',
  STAFF: '/center/dashboard',
  ACCOUNTANT: '/accountant/dashboard',
  // Allow ADMIN role to also go to center dashboard if they logged in as center admin
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userType, setUserType] = useState(null); // 'admin' or 'student'

  useEffect(() => {
    checkAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const { data } = await authAPI.verify();
        const payload = data?.data;

        if (payload?.type === 'admin') {
          setUser(payload.user);
          setStudent(null);
          setUserType('admin');
        } else if (payload?.type === 'student') {
          setStudent(payload.student);
          setUser(null);
          setUserType('student');
        } else {
          localStorage.removeItem('token');
          setUser(null);
          setStudent(null);
          setUserType(null);
        }
      } catch (error) {
        localStorage.removeItem('token');
        setUser(null);
        setStudent(null);
        setUserType(null);
      }
    } else {
      setUser(null);
      setStudent(null);
      setUserType(null);
    }
    setLoading(false);
  };

  const login = (token, userData, type) => {
    localStorage.setItem('token', token);
    if (type === 'admin') {
      setUser(userData);
      setStudent(null);
      setUserType('admin');
    } else if (type === 'student') {
      setStudent(userData);
      setUser(null);
      setUserType('student');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setStudent(null);
    setUserType(null);
  };

  const getDefaultRouteForRole = useMemo(() => {
    return (role) => roleDefaultRoutes[role] || '/admin-login';
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        student,
        userType,
        loading,
        login,
        logout,
        checkAuth,
        getDefaultRouteForRole,
      }}
    >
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
