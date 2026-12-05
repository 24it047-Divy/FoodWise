import { createContext, useContext, useState, useEffect } from 'react';
import { getToken, getUser, setToken as saveToken, setUser as saveUser, clearToken } from '../utils/auth';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setTokenState] = useState(() => getToken());
  const [user, setUserState] = useState(() => getUser());

  useEffect(() => {
    const handleAuthChange = () => {
      setTokenState(getToken());
      setUserState(getUser());
    };

    window.addEventListener('auth-change', handleAuthChange);
    return () => window.removeEventListener('auth-change', handleAuthChange);
  }, []);

  const login = (newToken, newUser) => {
    saveToken(newToken);
    if (newUser) saveUser(newUser);
    setTokenState(newToken);
    setUserState(newUser || null);
    window.dispatchEvent(new Event('auth-change'));
  };

  const logout = () => {
    clearToken();
    setTokenState(null);
    setUserState(null);
    window.dispatchEvent(new Event('auth-change'));
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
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
