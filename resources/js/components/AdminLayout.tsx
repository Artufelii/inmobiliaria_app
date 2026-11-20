import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Brand } from './Brand';
import { Icon } from './Icon';

interface NavItem {
    to: string;
    label: string;
    permission: string;
}

const NAV_ITEMS: NavItem[] = [
    { to: '/admin/propiedades', label: 'Propiedades', permission: 'properties.view' },
    { to: '/admin/embudo', label: 'Embudo de ventas', permission: 'leads.view' },
    { to: '/admin/estadisticas', label: 'Estadísticas', permission: 'stats.view' },
    { to: '/admin/testimonios', label: 'Testimonios', permission: 'testimonials.view' },
    { to: '/admin/usuarios', label: 'Usuarios', permission: 'users.view' },
    { to: '/admin/roles', label: 'Roles', permission: 'roles.view' },
];

export function AdminLayout() {
    const { user, logout, hasPermission } = useAuth();
    const navigate = useNavigate();
    const [loggingOut, setLoggingOut] = useState(false);

    const visibleItems = NAV_ITEMS.filter((item) => hasPermission(item.permission));

    async function handleLogout() {
        setLoggingOut(true);
        await logout();
        navigate('/admin/login', { replace: true });
    }

    return (
        <div className="admin-shell">
            <header className="admin-header">
                <div className="admin-header__inner">
                    <Brand to="/admin" subtitle="Administración" />

                    <nav className="admin-nav" aria-label="Navegación del dashboard">
                        {visibleItems.map((item) => (
                            <NavLink key={item.to} to={item.to}>
                                {item.label}
                            </NavLink>
                        ))}
                    </nav>

                    <div className="admin-user">
                        <span className="admin-user__name">{user?.name}</span>
                        <Link to="/" className="admin-user__site">
                            Ver sitio
                        </Link>
                        <button
                            type="button"
                            className="btn btn--ghost btn--sm"
                            onClick={handleLogout}
                            disabled={loggingOut}
                        >
                            <Icon name="logout" size={17} />
                            {loggingOut ? 'Saliendo...' : 'Salir'}
                        </button>
                    </div>
                </div>
            </header>

            <main className="admin-main">
                <div className="container">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
