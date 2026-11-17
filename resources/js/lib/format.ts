const currencyFormatter = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat('es-MX');

export function formatPrice(price: string | number): string {
    return currencyFormatter.format(Number(price));
}

export function formatNumber(value: number): string {
    return numberFormatter.format(value);
}

export function formatDate(value: string): string {
    return new Intl.DateTimeFormat('es-MX', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(new Date(value));
}

export function formatWeekday(value: string): string {
    const date = new Date(`${value}T00:00:00`);
    const label = new Intl.DateTimeFormat('es-MX', { weekday: 'short' }).format(date);

    return label.charAt(0).toUpperCase() + label.slice(1);
}
