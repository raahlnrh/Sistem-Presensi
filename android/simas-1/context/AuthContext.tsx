import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── Tipe data ───────────────────────────────────────────────────────────────

export type AccountType = 'user' | 'siswa';
export type UserRole = 'admin' | 'guru' | 'siswa';

export interface AuthUser {
    accountType: AccountType;
    role: UserRole;
    // Data mentah dari backend (User atau Siswa)
    data: Record<string, any>;
    // Data profil lengkap (guru dari tabel guru, atau info tambahan siswa)
    profile?: Record<string, any>;
}

interface AuthContextValue {
    authUser: AuthUser | null;
    isLoading: boolean;
    login: (payload: AuthUser) => Promise<void>;
    logout: () => Promise<void>;
}

// ─── Context ─────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextValue | null>(null);

const STORAGE_KEY = 'auth_data';

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
    const [authUser, setAuthUser] = useState<AuthUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Cek apakah sudah ada sesi tersimpan saat pertama kali dibuka
    useEffect(() => {
        const restoreSession = async () => {
            try {
                const stored = await AsyncStorage.getItem(STORAGE_KEY);
                if (stored) {
                    setAuthUser(JSON.parse(stored));
                }
            } catch {
                // Abaikan error, mulai ulang dari login
            } finally {
                setIsLoading(false);
            }
        };
        restoreSession();
    }, []);

    const login = async (payload: AuthUser) => {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
        setAuthUser(payload);
    };

    const logout = async () => {
        await AsyncStorage.removeItem(STORAGE_KEY);
        setAuthUser(null);
    };

    return (
        <AuthContext.Provider value={{ authUser, isLoading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAuth(): AuthContextValue {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth harus digunakan di dalam AuthProvider');
    return ctx;
}
