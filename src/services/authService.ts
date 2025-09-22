import { User } from '../types';

const BASE_URL = 'http://localhost/MR_LION/backend';

/**
 * Login with email and password — uses PHP session via cookies
 */
export const login = async (email: string, password: string): Promise<User> => {
  const formData = new FormData();
  formData.append('email', email);
  formData.append('password', password);

  const response = await fetch(`${BASE_URL}/login.php`, {
    method: 'POST',
    body: formData,
    credentials: 'include', // Required for session cookies
  });

  const data = await response.json();

  if (response.ok && data.status === 'success' && data.user) {
    return {
      id: data.user.id.toString(),
      name: data.user.name,
      email: data.user.email,
      role: data.user.role as 'user' | 'admin',
    };
  } else {
    throw new Error(data.message || 'Login failed');
  }
};

/**
 * Register new user — optional if you don’t expose public registration
 */
export const register = async (name: string, email: string, password: string): Promise<void> => {
  const formData = new FormData();
  formData.append('name', name);
  formData.append('email', email);
  formData.append('password', password);

  const response = await fetch(`${BASE_URL}/register.php`, {
    method: 'POST',
    body: formData,
    credentials: 'include',
  });

  const data = await response.json();

  if (response.ok && data.status === 'success') {
    return;
  } else {
    throw new Error(data.message || 'Registration failed');
  }
};

/**
 * Logout — destroys session on server and clears cookies
 */
export const logout = async (): Promise<void> => {
  await fetch(`${BASE_URL}/logout.php`, {
    method: 'POST',
    credentials: 'include',
  });
};

/**
 * Get current logged-in user (from session)
 */
export const getCurrentUser = async (): Promise<User | null> => {
  const response = await fetch(`${BASE_URL}/get_user_session.php`, {
    method: 'GET',
    credentials: 'include',
  });

  if (!response.ok) return null;

  const result = await response.json();

  if (result?.status === 'authenticated' && result.user) {
    return {
      id: result.user.id.toString(),
      name: result.user.name,
      email: result.user.email,
      role: result.user.role as 'user' | 'admin',
    };
  }

  return null;
};

/**
 * (Future) Forgot password request
 */
export const requestPasswordReset = async (email: string): Promise<{ message: string }> => {
  return { message: 'Password reset functionality will be implemented soon.' };
};

/**
 * (Future) Reset password
 */
export const resetPassword = async (token: string, password: string): Promise<void> => {
  throw new Error('Password reset functionality will be implemented soon.');
};
