import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
    id: string;
    email: string;
    name: string;
    role: 'pharmacy' | 'manufacturer' | 'regulator';
    organizationId: string;
}

interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    userRole: string | null;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
    setUser: (user: User, token: string) => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            token: null,
            isAuthenticated: false,
            userRole: null,

            login: async (email: string, password: string) => {
                // In production, this would call the auth API
                // Mock implementation for demonstration
                const mockUser: User = {
                    id: '1',
                    email,
                    name: 'John Doe',
                    role: email.includes('pharmacy') ? 'pharmacy' :
                        email.includes('manufacturer') ? 'manufacturer' : 'regulator',
                    organizationId: 'org-123',
                };

                const mockToken = 'mock-jwt-token';

                set({
                    user: mockUser,
                    token: mockToken,
                    isAuthenticated: true,
                    userRole: mockUser.role,
                });
            },

            logout: () => {
                set({
                    user: null,
                    token: null,
                    isAuthenticated: false,
                    userRole: null,
                });
            },

            setUser: (user: User, token: string) => {
                set({
                    user,
                    token,
                    isAuthenticated: true,
                    userRole: user.role,
                });
            },
        }),
        {
            name: 'auth-storage',
        }
    )
);
