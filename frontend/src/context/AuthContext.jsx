import React, { createContext, useContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import socket, { joinUserRoom } from '../socket/socket';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [token, setToken]     = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount: restore session from localStorage
  useEffect(() => {
    const savedToken = localStorage.getItem('agriconnect_token');
    const savedUser  = localStorage.getItem('agriconnect_user');

    if (savedToken && savedUser) {
      try {
        const decoded = jwtDecode(savedToken);
        // Check if token is expired
        if (decoded.exp * 1000 > Date.now()) {
          setToken(savedToken);
          const parsedUser = JSON.parse(savedUser);
          setUser(parsedUser);
          socket.connect();
          socket.once('connect', () => joinUserRoom(parsedUser.id));
        } else {
          // Token expired — clear storage
          localStorage.removeItem('agriconnect_token');
          localStorage.removeItem('agriconnect_user');
        }
      } catch (err) {
        localStorage.removeItem('agriconnect_token');
        localStorage.removeItem('agriconnect_user');
      }
    }
    setLoading(false);
  }, []);

  const login = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem('agriconnect_token', authToken);
    localStorage.setItem('agriconnect_user', JSON.stringify(userData));
    socket.connect();
    socket.once('connect', () => joinUserRoom(userData.id));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('agriconnect_token');
    localStorage.removeItem('agriconnect_user');
    socket.disconnect();
  };

  const isAuthenticated = () => !!token && !!user;

  const hasRole = (role) => user?.role === role;

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, isAuthenticated, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
};

export default AuthContext;
