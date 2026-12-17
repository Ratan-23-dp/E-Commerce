import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, adminApi } from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [customer, setCustomer] = useState(() => {
    const saved = localStorage.getItem('customerUser');
    return saved ? JSON.parse(saved) : null;
  });

  const [admin, setAdmin] = useState(() => {
    const saved = localStorage.getItem('adminUser');
    return saved ? JSON.parse(saved) : null;
  });

  const [cartCount, setCartCount] = useState(0);

  const refreshCartCount = useCallback(async () => {
    if (!localStorage.getItem('customerToken')) {
      setCartCount(0);
      return;
    }
    try {
      const { data } = await api.get('/cart');
      setCartCount(data.totalItems || 0);
    } catch {
      setCartCount(0);
    }
  }, []);

  // Validate stored customer & admin sessions on initial load
  useEffect(() => {
    const validateSessions = async () => {
      if (localStorage.getItem('customerToken')) {
        try {
          const { data } = await api.get('/auth/me');
          if (data.user?.role === 'customer') {
            setCustomer(data.user);
            localStorage.setItem('customerUser', JSON.stringify(data.user));
            refreshCartCount();
          } else {
            logoutCustomer();
          }
        } catch {
          logoutCustomer();
        }
      }

      if (localStorage.getItem('adminToken')) {
        try {
          const { data } = await adminApi.get('/auth/me');
          if (data.user?.role === 'admin') {
            setAdmin(data.user);
            localStorage.setItem('adminUser', JSON.stringify(data.user));
          } else {
            logoutAdmin();
          }
        } catch {
          logoutAdmin();
        }
      }
    };

    validateSessions();
  }, [refreshCartCount]);

  const loginCustomer = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('customerToken', data.token);
    localStorage.setItem('customerUser', JSON.stringify(data.user));
    setCustomer(data.user);
    await refreshCartCount();
    return data.user;
  };

  const registerCustomer = async (name, email, password) => {
    const { data } = await api.post('/auth/register', { name, email, password });
    localStorage.setItem('customerToken', data.token);
    localStorage.setItem('customerUser', JSON.stringify(data.user));
    setCustomer(data.user);
    await refreshCartCount();
    return data.user;
  };

  const logoutCustomer = () => {
    localStorage.removeItem('customerToken');
    localStorage.removeItem('customerUser');
    setCustomer(null);
    setCartCount(0);
  };

  const loginAdmin = async (email, password) => {
    const { data } = await adminApi.post('/auth/admin/login', { email, password });
    localStorage.setItem('adminToken', data.token);
    localStorage.setItem('adminUser', JSON.stringify(data.user));
    setAdmin(data.user);
    return data.user;
  };

  const registerAdmin = async (name, email, password, inviteCode) => {
    const { data } = await adminApi.post('/auth/admin/register', {
      name,
      email,
      password,
      inviteCode,
    });
    localStorage.setItem('adminToken', data.token);
    localStorage.setItem('adminUser', JSON.stringify(data.user));
    setAdmin(data.user);
    return data.user;
  };

  const logoutAdmin = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    setAdmin(null);
  };

  return (
    <AuthContext.Provider
      value={{
        customer,
        admin,
        cartCount,
        refreshCartCount,
        loginCustomer,
        registerCustomer,
        logoutCustomer,
        loginAdmin,
        registerAdmin,
        logoutAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
