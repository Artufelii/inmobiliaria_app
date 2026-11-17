export type Operation = 'venta' | 'renta';

export type LeadStatus = 'nuevo' | 'contactado' | 'negociacion' | 'cerrado';

export interface Property {
    id: number;
    title: string;
    description: string;
    operation: Operation;
    property_type: string;
    price: string;
    location: string;
    bedrooms: number | null;
    bathrooms: number | null;
    area: number | null;
    image_url: string | null;
    created_at: string;
}

export interface Lead {
    id: number;
    name: string;
    email: string;
    phone: string;
    subject: string;
    status: LeadStatus;
    created_at: string;
}

export interface Permission {
    id: number;
    name: string;
    slug: string;
}

export interface Role {
    id: number;
    name: string;
    slug: string;
    permissions: Permission[];
    users_count?: number;
}

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    roles: string[];
    permissions: string[];
}

export interface AdminUser {
    id: number;
    name: string;
    email: string;
    created_at: string;
    roles: Pick<Role, 'id' | 'name' | 'slug'>[];
}

export interface RolesResponse {
    roles: Role[];
    permissions: Permission[];
}

export interface LoginResponse {
    user: AuthUser;
    token: string;
}

export interface VisitDay {
    date: string;
    total: number;
}

export interface TopProperty {
    id: number;
    title: string;
    operation: Operation;
    image_url: string | null;
    visits_count: number;
}

export interface Stats {
    total_properties: number;
    total_leads: number;
    new_leads: number;
    total_visits: number;
    visits_last_7_days: VisitDay[];
    top_properties: TopProperty[];
}
