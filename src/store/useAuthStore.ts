import { create } from 'zustand';
import { User, UserRole } from '../types';
import { authService, DEMO_CUSTOMER_USER, DEMO_ADMIN_USER } from '../services/authService';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  
  // Actions
  login: (user: User, token: string) => void;
  logout: () => void;
  updateUser: (updatedUser: Partial<User>) => void;
  setRole: (role: UserRole) => void;
}

const initialAuth = authService.getCurrentUser();

export const useAuthStore = create<AuthState>((set) => ({
  user: initialAuth.user || DEMO_CUSTOMER_USER,
  token: initialAuth.token || 'mock-jwt-token-customer',
  isAuthenticated: !!(initialAuth.user && initialAuth.token),
  isAdmin: initialAuth.user?.role === 'ADMIN',

  login: (user, token) => {
    set({
      user,
      token,
      isAuthenticated: true,
      isAdmin: user.role === 'ADMIN',
    });
  },

  logout: () => {
    authService.logout();
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      isAdmin: false,
    });
  },

  updateUser: (updatedFields) => {
    set((state) => {
      const newUser = state.user ? { ...state.user, ...updatedFields } : null;
      if (newUser) {
        authService.updateProfile(updatedFields);
      }
      return { user: newUser };
    });
  },

  setRole: (role) => {
    const selectedUser = role === 'ADMIN' ? DEMO_ADMIN_USER : DEMO_CUSTOMER_USER;
    const token = `mock-jwt-token-${role.toLowerCase()}`;
    authService.login(selectedUser.email);

    set({
      user: selectedUser,
      token,
      isAuthenticated: true,
      isAdmin: role === 'ADMIN',
    });
  },
}));
