import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('family_kupi_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const login = (username, password) => {
    // Default admin seed: username "bumaya", password "familykupi123"
    if (username.trim().toLowerCase() === 'bumaya' && password === 'familykupi123') {
      const userData = {
        id: 1,
        username: 'bumaya',
        nama: 'Bu Maya',
        role: 'Pemilik Warung',
      };
      setUser(userData);
      localStorage.setItem('family_kupi_user', JSON.stringify(userData));
      return { success: true };
    }
    return { 
      success: false, 
      message: 'Username atau password salah! Gunakan: bumaya / familykupi123' 
    };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('family_kupi_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
