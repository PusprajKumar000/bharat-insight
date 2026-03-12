import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '@/types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  role: 'admin' | 'viewer';
  setUser: (user: User | null) => void;
  setRole: (role: 'admin' | 'viewer') => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      role: 'viewer',
      setUser: (user) => set({ user, isAuthenticated: !!user, role: user?.role ?? 'viewer' }),
      setRole: (role) => set((state) => ({
        role,
        user: state.user ? { ...state.user, role } : null,
      })),
      logout: () => set({ user: null, isAuthenticated: false, role: 'viewer' }),
    }),
    {
      name: 'bharat-auth', // localStorage key
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        role: state.role,
      }),
    }
  )
);
