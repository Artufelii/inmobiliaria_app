import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../components/EmptyState';
import { Icon } from '../../components/Icon';
import { LoadingState } from '../../components/LoadingState';
import { OPERATION_LABELS } from '../../constants';
import { api, getApiError } from '../../lib/api';
import { formatNumber, formatWeekday } from '../../lib/format';
import type { Stats } from '../../types';

export function AdminStatsPage() {
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    async function loadStats() {
        setLoading(true);
        setError('');

        try {
            const { data } = await api.get<Stats>('/admin/stats');
            setStats(data);
        } catch (loadError) {
            setError(getApiError(loadError));
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        void loadStats();
    }, []);

    const lastSevenDaysTotal =
        stats?.visits_last_7_days.reduce((total, day) => total + day.total, 0) ?? 0;
    const maxDailyVisits = Math.max(
        ...(stats?.visits_last_7_days.map((day) => day.total) ?? [0]),
        1
    );
    const maxTopVisits = Math.max(
        ...(stats?.top_properties.map((property) => property.visits_count) ?? [0]),
        1
    );

    return (
        <>
            <div className="page-head">
                <div>
                    <p className="eyebrow">Dashboard</p>
                    <h1>Estadísticas</h1>
                    <p>Visitas al sitio y los inmuebles que más interés generan.</p>
                </div>
                <button type="button" className="btn btn--ghost" onClick={() => void loadStats()}>
                    Actualizar
                </button>
            </div>

            {loading && <LoadingState text="Cargando estadísticas..." />}

            {!loading && error && (
                <div className="alert alert--error">
                    <span>{error}</span>
                    <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => void loadStats()}
                    >
                        Reintentar
                    </button>
                </div>
            )}

            {!loading && !error && stats && (
                <>
                    <div className="stats-grid">
                        <article className="stat-card">
                            <span className="stat-card__icon">
                                <Icon name="eye" size={22} />
                            </span>
                            <p className="stat-card__label">Visitas totales</p>
                            <p className="stat-card__value">
                                {formatNumber(stats.total_visits)}
                            </p>
                            <p className="stat-card__hint">Páginas vistas en el sitio</p>
                        </article>

                        <article className="stat-card">
                            <span className="stat-card__icon">
                                <Icon name="calendar" size={22} />
                            </span>
                            <p className="stat-card__label">Últimos 7 días</p>
                            <p className="stat-card__value">{formatNumber(lastSevenDaysTotal)}</p>
                            <p className="stat-card__hint">Visitas de la última semana</p>
                        </article>

                        <article className="stat-card">
                            <span className="stat-card__icon">
                                <Icon name="users" size={22} />
                            </span>
                            <p className="stat-card__label">Contactos</p>
                            <p className="stat-card__value">{formatNumber(stats.total_leads)}</p>
                            <p className="stat-card__hint">Registrados en el embudo</p>
                        </article>

                        <article className="stat-card">
                            <span className="stat-card__icon">
                                <Icon name="spark" size={22} />
                            </span>
                            <p className="stat-card__label">Contactos nuevos</p>
                            <p className="stat-card__value">{formatNumber(stats.new_leads)}</p>
                            <p className="stat-card__hint">Pendientes de atender</p>
                        </article>

                        <article className="stat-card">
                            <span className="stat-card__icon">
                                <Icon name="building" size={22} />
                            </span>
                            <p className="stat-card__label">Propiedades</p>
                            <p className="stat-card__value">
                                {formatNumber(stats.total_properties)}
                            </p>
                            <p className="stat-card__hint">Publicadas actualmente</p>
                        </article>
                    </div>

                    <div className="stats-columns">
                        <div className="card">
                            <div className="card-heading">
                                <h2>Visitas de los últimos 7 días</h2>
                                <p>Cada barra representa las visitas registradas en el día.</p>
                            </div>

                            <div className="chart">
                                {stats.visits_last_7_days.map((day) => {
                                    const height =
                                        day.total === 0
                                            ? 2
                                            : Math.max((day.total / maxDailyVisits) * 100, 8);

                                    return (
                                        <div className="chart__column" key={day.date}>
                                            <span className="chart__value">{day.total}</span>
                                            <div className="chart__track">
                                                <div
                                                    className="chart__bar"
                                                    style={{ height: `${height}%` }}
                                                />
                                            </div>
                                            <span className="chart__label">
                                                {formatWeekday(day.date)}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="card">
                            <div className="card-heading">
                                <h2>Inmuebles más visitados</h2>
                                <p>Las propiedades que más interés han despertado.</p>
                            </div>

                            {stats.top_properties.length === 0 ? (
                                <EmptyState
                                    icon="chart"
                                    title="Aún no hay visitas"
                                    text="Cuando alguien abra una propiedad, aparecerá aquí."
                                />
                            ) : (
                                <ol className="top-list">
                                    {stats.top_properties.map((property, index) => (
                                        <li className="top-item" key={property.id}>
                                            <span className="top-item__rank">{index + 1}</span>
                                            <div className="top-item__info">
                                                <div className="top-item__head">
                                                    <Link to={`/propiedades/${property.id}`}>
                                                        {property.title}
                                                    </Link>
                                                    <span>
                                                        {formatNumber(property.visits_count)}{' '}
                                                        {property.visits_count === 1
                                                            ? 'visita'
                                                            : 'visitas'}
                                                    </span>
                                                </div>
                                                <div className="top-item__meta">
                                                    <span
                                                        className={`badge badge--${property.operation}`}
                                                    >
                                                        {OPERATION_LABELS[property.operation]}
                                                    </span>
                                                </div>
                                                <div className="top-item__track">
                                                    <div
                                                        style={{
                                                            width:
                                                                property.visits_count === 0
                                                                    ? '0%'
                                                                    : `${Math.max(
                                                                          (property.visits_count /
                                                                              maxTopVisits) *
                                                                              100,
                                                                          4
                                                                      )}%`,
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        </li>
                                    ))}
                                </ol>
                            )}
                        </div>
                    </div>
                </>
            )}
        </>
    );
}
