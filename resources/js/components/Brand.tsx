import { Link } from 'react-router-dom';
import { APP_NAME } from '../constants';

interface BrandProps {
    to?: string;
    subtitle?: string;
    light?: boolean;
}

export function Brand({ to = '/', subtitle, light = false }: BrandProps) {
    const logo = light ? '/logo-dark.svg' : '/logo-horizontal.svg';
    const logoClass = light
        ? 'brand__logo brand__logo--stacked'
        : 'brand__logo brand__logo--horizontal';

    return (
        <Link
            to={to}
            className={`brand${light ? ' brand--light' : ''}`}
            aria-label={`${APP_NAME}, ir al inicio`}
        >
            <img className={logoClass} src={logo} alt={APP_NAME} />
            {subtitle && <span className="brand__subtitle">{subtitle}</span>}
        </Link>
    );
}
