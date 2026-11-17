import { createContext, useContext, useState, type ReactNode } from 'react';
import { api, TOKEN_KEY, USER_KEY } from '../lib/api';
import type { AuthUser, LoginResponse } from '../types';

interface AuthContextValue {
    user: AuthUser | null;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    hasRole: (slug: string) => boolean;
    hasPermission: (slug: string) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredUser(): AuthUser | null {
    const stored = localStorage.getItem(USER_KEY);

    if (!stored) {
        return null;
    }

    try {
        const parsed = JSON.parse(stored) as Partial<AuthUser>;

        if (!parsed || typeof parsed !== 'object') {
            return null;
        }

        // Sesiones guardadas con la versión anterior no tienen roles ni permisos.
        // Se descartan para obligar a un inicio de sesión con los datos nuevos.
        if (!Array.isArray(parsed.roles) || !Array.isArray(parsed.permissions)) {
            localStorage.removeItem(USER_KEY);
            localStorage.removeItem(TOKEN_KEY);

            return null;
        }

        return {
            id: Number(parsed.id ?? 0),
            name: String(parsed.name ?? ''),
            email: String(parsed.email ?? ''),
            roles: parsed.roles,
            permissions: parsed.permissions,
        };
    } catch {
        return null;
    }
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(readStoredUser);

    async function login(email: string, password: string): Promise<void> {
        const { data } = await api.post<LoginResponse>('/login', { email, password });

        localStorage.setItem(TOKEN_KEY, data.token);
        localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        setUser(data.user);
    }

    async function logout(): Promise<void> {
        try {
            await api.post('/logout');
        } catch {
            // Si el token ya no es válido, igual cerramos la sesión local.
        }

        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        setUser(null);
    }

    function hasRole(slug: string): boolean {
        return Boolean(user?.roles.includes(slug));
    }

    function hasPermission(slug: string): boolean {
        if (!user) {
            return false;
        }

        // El rol administrador siempre tiene acceso.
        return user.roles.includes('admin') || user.permissions.includes(slug);
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated: Boolean(user),
                login,
                logout,
                hasRole,
                hasPermission,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error('useAuth debe usarse dentro de AuthProvider.');
    }

    return context;
}
