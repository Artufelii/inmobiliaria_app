import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { CONTACT_EMAIL, CONTACT_PHONE, SERVICES } from '../constants';
import { Brand } from './Brand';
import { Icon } from './Icon';

const navigation = [
    { label: 'Inicio', href: '/#inicio' },
    { label: 'Propiedades', href: '/#propiedades' },
    { label: 'Nosotros', href: '/#nosotros' },
    { label: 'Servicios', href: '/#servicios' },
    { label: 'Testimonios', href: '/#testimonios' },
    { label: 'Contacto', href: '/#contacto' },
];

export function PublicLayout() {
    const [menuOpen, setMenuOpen] = useState(false);
    const { pathname } = useLocation();

    useEffect(() => {
        setMenuOpen(false);
    }, [pathname]);

    const phoneHref = `tel:${CONTACT_PHONE.replace(/\s+/g, '')}`;

    return (
        <div className="site">
            <header className="site-header">
                <div className="container site-header__inner">
                    <Brand />

                    <nav className="site-nav" aria-label="Navegación principal">
                        {navigation.map((item) => (
                            <a key={item.href} href={item.href}>
                                {item.label}
                            </a>
                        ))}
                    </nav>

                    <div className="site-header__actions">
                        <Link className="btn btn--outline btn--sm" to="/admin/login">
                            Acceso trabajadores
                        </Link>
                    </div>

                    <button
                        type="button"
                        className="menu-button"
                        onClick={() => setMenuOpen((open) => !open)}
                        aria-expanded={menuOpen}
                        aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
                    >
                        <Icon name={menuOpen ? 'close' : 'menu'} size={22} />
                    </button>
                </div>

                {menuOpen && (
                    <nav className="mobile-nav" aria-label="Navegación móvil">
                        {navigation.map((item) => (
                            <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
                                {item.label}
                            </a>
                        ))}
                        <Link
                            className="btn btn--primary btn--sm"
                            to="/admin/login"
                            onClick={() => setMenuOpen(false)}
                        >
                            Acceso trabajadores
                        </Link>
                    </nav>
                )}
            </header>

            <main className="site-main">
                <Outlet />
            </main>

            <footer className="site-footer">
                <div className="container footer-grid">
                    <div className="footer-brand">
                        <Brand light />
                        <p>
                            Casas y departamentos en venta y renta. Te acompañamos en cada paso
                            para encontrar el lugar correcto.
                        </p>
                    </div>

                    <div className="footer-column">
                        <h3>Explora</h3>
                        {navigation.map((item) => (
                            <a key={item.href} href={item.href}>
                                {item.label}
                            </a>
                        ))}
                    </div>

                    <div className="footer-column">
                        <h3>Servicios</h3>
                        {SERVICES.map((service) => (
                            <a key={service.title} href="/#servicios">
                                {service.title}
                            </a>
                        ))}
                    </div>

                    <div className="footer-column">
                        <h3>Contacto</h3>
                        <a href={`mailto:${CONTACT_EMAIL}`}>
                            <Icon name="mail" size={16} />
                            {CONTACT_EMAIL}
                        </a>
                        <a href={phoneHref}>
                            <Icon name="phone" size={16} />
                            {CONTACT_PHONE}
                        </a>
                    </div>
                </div>

                <div className="container footer-bottom">
                    <p>© {new Date().getFullYear()} Roots Inmobiliaria. Todos los derechos reservados.</p>
                </div>
            </footer>
        </div>
    );
}
