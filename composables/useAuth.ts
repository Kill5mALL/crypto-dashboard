import { useState } from '#app';
import { useRouter } from 'vue-router';
import { useProfile } from './useProfile';

export const useAuth = () => {
  const isAuthenticated = useState<boolean>('auth-state', () => false);
  
  // Try to load auth state from local storage on client side
  if (import.meta.client) {
    const isAuth = localStorage.getItem('is_authenticated');
    if (isAuth === 'true') {
      isAuthenticated.value = true;
    }
  }

  const login = (email: string, pass: string) => {
    // In a real app we'd query the DB. Here we just check our mock DB.
    const savedAccountStr = localStorage.getItem('mock_user_account');
    if (!savedAccountStr) {
      return { success: false, message: 'Account not found. Please register first.' };
    }
    const savedAccount = JSON.parse(savedAccountStr);
    if (savedAccount.email === email && savedAccount.password === pass) {
      isAuthenticated.value = true;
      localStorage.setItem('is_authenticated', 'true');
      return { success: true };
    }
    return { success: false, message: 'Invalid credentials. Check email and password.' };
  };

  const register = (name: string, email: string, pass: string) => {
    localStorage.setItem('mock_user_account', JSON.stringify({ email, password: pass }));
    isAuthenticated.value = true;
    localStorage.setItem('is_authenticated', 'true');
    
    // Sync with the profile state
    const profile = useProfile();
    profile.value.name = name;
    profile.value.email = email;
    profile.value.avatarUrl = '';
    
    // We already have a watcher in useProfile that saves this to local storage
    
    return { success: true };
  };

  const logout = () => {
    isAuthenticated.value = false;
    localStorage.removeItem('is_authenticated');
  };

  return { isAuthenticated, login, register, logout };
};
