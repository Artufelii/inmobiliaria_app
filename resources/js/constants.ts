import type { LeadStatus, Operation, TestimonialService, TestimonialStatus } from './types';

export const APP_NAME = import.meta.env.VITE_APP_NAME || 'Roots Inmobiliaria';

export const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL || 'contacto@inmobiliaria.com';

export const CONTACT_PHONE = import.meta.env.VITE_CONTACT_PHONE || '+52 33 1234 5678';

export const SERVICES = [
    {
        title: 'Venta de inmuebles',
        description:
            'Te acompañamos para encontrar el inmueble correcto y cerrar la operación con seguridad.',
        icon: 'home',
    },
    {
        title: 'Administración de inmuebles',
        description:
            'Cuidamos tu propiedad, nos ocupamos de la renta y atendemos a los inquilinos por ti.',
        icon: 'building',
    },
    {
        title: 'Asesoría para la compra de inmuebles',
        description:
            'Resolvemos tus dudas y te guiamos en cada paso hasta conseguir tu nuevo hogar.',
        icon: 'key',
    },
] as const;

export const LEAD_STATUSES: { value: LeadStatus; label: string }[] = [
    { value: 'nuevo', label: 'Nuevo' },
    { value: 'contactado', label: 'Contactado' },
    { value: 'negociacion', label: 'En negociación' },
    { value: 'cerrado', label: 'Cerrado' },
];

export const TESTIMONIAL_SERVICES: { value: TestimonialService; label: string }[] = [
    { value: 'compra', label: 'Compré mi propiedad' },
    { value: 'renta', label: 'Renté una propiedad' },
    { value: 'venta', label: 'Vendí mi propiedad' },
    { value: 'administracion', label: 'Administraron mi propiedad' },
];

export const TESTIMONIAL_STATUSES: { value: TestimonialStatus; label: string }[] = [
    { value: 'pendiente', label: 'Pendiente' },
    { value: 'aprobado', label: 'Aprobado' },
    { value: 'rechazado', label: 'Rechazado' },
];

export const PROPERTY_TYPES = ['Casa', 'Departamento', 'Penthouse', 'Loft'];

export const OPERATION_LABELS: Record<Operation, string> = {
    venta: 'Venta',
    renta: 'Renta',
};
