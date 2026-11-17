import axios from 'axios';

export const TOKEN_KEY = 'inmobiliaria_token';
export const USER_KEY = 'inmobiliaria_user';

export const api = axios.create({
    baseURL: '/api',
    headers: {
        Accept: 'application/json',
    },
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem(TOKEN_KEY);

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
            const isLoginRequest = error.config?.url === '/login';

            if (!isLoginRequest) {
                localStorage.removeItem(TOKEN_KEY);
                localStorage.removeItem(USER_KEY);

                if (
                    window.location.pathname.startsWith('/admin') &&
                    window.location.pathname !== '/admin/login'
                ) {
                    window.location.href = '/admin/login';
                }
            }
        }

        return Promise.reject(error);
    }
);

export function getFieldErrors(error: unknown): Record<string, string> {
    if (!axios.isAxiosError(error)) {
        return {};
    }

    const errors = error.response?.data?.errors;

    if (!errors || typeof errors !== 'object') {
        return {};
    }

    return Object.fromEntries(
        Object.entries(errors).map(([field, messages]) => [
            field,
            Array.isArray(messages) ? String(messages[0]) : String(messages),
        ])
    );
}

export function getApiError(error: unknown): string {
    if (!axios.isAxiosError(error)) {
        return 'Ocurrió un error inesperado. Inténtalo de nuevo.';
    }

    if (error.response?.status === 429) {
        return 'Demasiadas solicitudes. Espera un momento e inténtalo de nuevo.';
    }

    if (error.response?.status === 401) {
        return 'Tu sesión expiró. Vuelve a iniciar sesión.';
    }

    if (error.response?.status && error.response.status >= 500) {
        return 'Ocurrió un error en el servidor. Inténtalo más tarde.';
    }

    const fieldErrors = getFieldErrors(error);
    const firstFieldError = Object.values(fieldErrors)[0];

    if (firstFieldError) {
        return firstFieldError;
    }

    const message = error.response?.data?.message;

    return typeof message === 'string' ? message : 'Ocurrió un error. Inténtalo de nuevo.';
}
