import type { ReactNode } from 'react';
import { useAuth } from '../context/AuthContext';
import { Icon } from './Icon';

interface RequirePermissionProps {
    permission: string;
    children: ReactNode;
}

/**
 * Protege una vista del dashboard según el permiso del usuario.
 * Muestra un aviso en lugar de redirigir, para evitar bucles de navegación.
 */
export function RequirePermission({ permission, children }: RequirePermissionProps) {
    const { hasPermission } = useAuth();

    if (hasPermission(permission)) {
        return <>{children}</>;
    }

    return (
        <div className="card access-denied">
            <span className="access-denied__icon">
                <Icon name="lock" size={26} />
            </span>
            <h1>Acceso restringido</h1>
            <p>Tu cuenta no tiene permiso para ver esta sección del dashboard.</p>
        </div>
    );
}
