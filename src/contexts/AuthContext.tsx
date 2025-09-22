import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';
import { User } from '../types';
import {
  login as apiLogin,
  register as apiRegister,
  logout as apiLogout,
  getCurrentUser,
  requestPasswordReset as apiRequestPasswordReset,
  resetPassword as apiResetPassword,
} from '../services/authService';

interface AuthContextType {
  user: User | null;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<{ message: string; resetLink?: string }>;
  resetPassword: (token: string, password: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // ✅ Check session on first load
  useEffect(() => {
    const initializeSession = async () => {
      try {
        const currentUser = await getCurrentUser();
        if (currentUser) {
          setUser(currentUser);
          setIsAuthenticated(true);
        } else {
          setUser(null);
          setIsAuthenticated(false);
        }
      } catch (err) {
        console.error('Session check failed:', err);
        setUser(null);
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };

    initializeSession();
  }, []);

  // ✅ Login with credentials
const login = async (email: string, password: string): Promise<User> => {
  await apiLogin(email, password);

  // Retry until session is set (max 5 tries with 300ms gap)
  let retries = 5;
  let sessionUser: User | null = null;

  while (retries > 0) {
    sessionUser = await getCurrentUser();
    if (sessionUser) break;
    await new Promise((res) => setTimeout(res, 300));
    retries--;
  }

  if (sessionUser) {
    setUser(sessionUser);
    setIsAuthenticated(true);
    return sessionUser;
  } else {
    throw new Error('Login succeeded but session not available');
  }
};


  // ✅ Register
  const register = async (
    name: string,
    email: string,
    password: string
  ): Promise<boolean> => {
    await apiRegister(name, email, password);
    return true;
  };

  // ✅ Logout
  const logout = async (): Promise<void> => {
    try {
      await apiLogout();
      setUser(null);
      setIsAuthenticated(false);
      localStorage.removeItem('cart');
      localStorage.removeItem('wishlist');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const requestPasswordReset = async (email: string) => {
    return await apiRequestPasswordReset(email);
  };

  const resetPassword = async (token: string, password: string) => {
    await apiResetPassword(token, password);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        isAuthenticated,
        isLoading,
        login,
        register,
        logout,
        requestPasswordReset,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Hook
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
