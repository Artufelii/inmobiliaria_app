import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

interface EmptyStateProps {
    icon?: IconName;
    title: string;
    text?: string;
    children?: ReactNode;
}

export function EmptyState({ icon = 'home', title, text, children }: EmptyStateProps) {
    return (
        <div className="empty-state">
            <span className="empty-state__icon">
                <Icon name={icon} size={28} />
            </span>
            <h3>{title}</h3>
            {text && <p>{text}</p>}
            {children}
        </div>
    );
}
