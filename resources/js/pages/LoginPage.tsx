import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Brand } from '../components/Brand';
import { Icon } from '../components/Icon';
import { useAuth } from '../context/AuthContext';
import { getApiError } from '../lib/api';

export function LoginPage() {
    const { isAuthenticated, login } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [sending, setSending] = useState(false);

    if (isAuthenticated) {
        return <Navigate to="/admin" replace />;
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (sending) {
            return;
        }

        setSending(true);
        setError('');

        try {
            await login(email, password);
            navigate('/admin', { replace: true });
        } catch (loginError) {
            setError(getApiError(loginError));
        } finally {
            setSending(false);
        }
    }

    return (
        <div className="login-page">
            <aside className="login-aside">
                <Brand to="/" light />
                <div className="login-aside__content">
                    <p className="eyebrow">Panel de administración</p>
                    <h1>Gestiona propiedades, contactos, visitas y tu equipo.</h1>
                    <p>
                        Este espacio es exclusivo para el equipo de la inmobiliaria. Desde aquí
                        puedes mantener actualizado el sitio y dar seguimiento a cada cliente.
                    </p>
                </div>
                <Link to="/" className="login-back">
                    <Icon name="arrow-right" size={17} className="icon-flip" />
                    Volver al sitio
                </Link>
            </aside>

            <main className="login-main">
                <div className="login-card">
                    <p className="eyebrow">Acceso</p>
                    <h2>Iniciar sesión</h2>
                    <p className="login-card__intro">
                        Ingresa con tu correo y contraseña de trabajador.
                    </p>

                    {error && (
                        <div className="alert alert--error" role="alert">
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} noValidate>
                        <div className="field">
                            <label htmlFor="login-email">Correo electrónico</label>
                            <input
                                id="login-email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                placeholder="tu@correo.com"
                            />
                        </div>

                        <div className="field">
                            <label htmlFor="login-password">Contraseña</label>
                            <input
                                id="login-password"
                                name="password"
                                type="password"
                                autoComplete="current-password"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                placeholder="••••••••"
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn--primary btn--full"
                            disabled={sending}
                        >
                            {sending ? 'Ingresando...' : 'Entrar al dashboard'}
                        </button>
                    </form>

                    <p className="login-card__note">
                        ¿No recuerdas tus datos? Contacta al administrador del sitio.
                    </p>
                </div>
            </main>
        </div>
    );
}
