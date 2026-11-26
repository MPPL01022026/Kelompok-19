import React, { createContext, useContext, useState, useEffect } from 'react';
<<<<<<< HEAD
=======
import { api } from '../services/api';
>>>>>>> 95034dd9f0f7ac1e9b245255c11fde17c96f2869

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

<<<<<<< HEAD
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
=======
  const [loading, setLoading] = useState(true);

  // Check session on mount
  useEffect(() => {
    async function checkSession() {
      try {
        const data = await api.auth.me();
        if (data?.user) {
          setUser(data.user);
          localStorage.setItem('family_kupi_user', JSON.stringify(data.user));
        }
      } catch (err) {
        // Not logged in or session expired
        // Keep cached user if offline or clear if needed
      } finally {
        setLoading(false);
      }
    }
    checkSession();
  }, []);

  const login = async (username, password) => {
    try {
      const data = await api.auth.login(username, password);
      if (data?.user) {
        setUser(data.user);
        localStorage.setItem('family_kupi_user', JSON.stringify(data.user));
        return { success: true, message: data.message };
      }
      return { success: false, message: 'Gagal login.' };
    } catch (err) {
      // Local fallback for offline demo testing if server is unreachable
      if (username.trim().toLowerCase() === 'bumaya' && password === 'familykupi123') {
        const localUser = {
          id: 1,
          username: 'bumaya',
          nama: 'Bu Maya',
          role: 'Pemilik Warung',
        };
        setUser(localUser);
        localStorage.setItem('family_kupi_user', JSON.stringify(localUser));
        return { success: true };
      }
      return { success: false, message: err.message || 'Username atau password salah!' };
    }
  };

  const logout = async () => {
    try {
      await api.auth.logout();
    } catch (err) {
      console.warn('Logout API failed:', err);
    } finally {
      setUser(null);
      localStorage.removeItem('family_kupi_user');
    }
  };

  const updateProfile = async (formData) => {
    try {
      const res = await api.auth.updateProfile(formData);
      if (res?.user) {
        setUser(res.user);
        localStorage.setItem('family_kupi_user', JSON.stringify(res.user));
        return { success: true, message: res.message };
      }
      return { success: false, message: 'Gagal memperbarui profil.' };
    } catch (err) {
      return { success: false, message: err.message || 'Gagal memperbarui username atau kata sandi.' };
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateProfile, isAuthenticated: !!user, loading }}>
>>>>>>> 95034dd9f0f7ac1e9b245255c11fde17c96f2869
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
