import { useEffect, useState } from 'react';
import { EmptyState } from '../../components/EmptyState';
import { LoadingState } from '../../components/LoadingState';
import { LEAD_STATUSES } from '../../constants';
import { api, getApiError } from '../../lib/api';
import { formatDate } from '../../lib/format';
import type { Lead, LeadStatus } from '../../types';

export function AdminLeadsPage() {
    const [leads, setLeads] = useState<Lead[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
        null
    );
    const [updatingId, setUpdatingId] = useState<number | null>(null);

    async function loadLeads() {
        setLoading(true);
        setError('');

        try {
            const { data } = await api.get<Lead[]>('/admin/leads');
            setLeads(data);
        } catch (loadError) {
            setError(getApiError(loadError));
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        void loadLeads();
    }, []);

    async function handleStatusChange(lead: Lead, status: LeadStatus) {
        setUpdatingId(lead.id);
        setFeedback(null);

        try {
            const { data } = await api.patch<Lead>(`/admin/leads/${lead.id}/status`, {
                status,
            });

            setLeads((current) => current.map((item) => (item.id === lead.id ? data : item)));
            setFeedback({ type: 'success', text: 'Estado actualizado correctamente.' });
        } catch (updateError) {
            setFeedback({ type: 'error', text: getApiError(updateError) });
        } finally {
            setUpdatingId(null);
        }
    }

    return (
        <>
            <div className="page-head">
                <div>
                    <p className="eyebrow">Dashboard</p>
                    <h1>Embudo de ventas</h1>
                    <p>
                        Contactos que llegaron desde el formulario de la página principal.
                    </p>
                </div>
                <span className="count-pill">
                    {leads.length} {leads.length === 1 ? 'contacto' : 'contactos'}
                </span>
            </div>

            {feedback && (
                <div className={`alert alert--${feedback.type}`} role="status">
                    <span>{feedback.text}</span>
                </div>
            )}

            {loading && <LoadingState text="Cargando contactos..." />}

            {!loading && error && (
                <div className="alert alert--error">
                    <span>{error}</span>
                    <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => void loadLeads()}
                    >
                        Reintentar
                    </button>
                </div>
            )}

            {!loading && !error && leads.length === 0 && (
                <EmptyState
                    icon="users"
                    title="Todavía no hay contactos"
                    text="Los mensajes que se envíen desde el formulario aparecerán aquí."
                />
            )}

            {!loading && !error && leads.length > 0 && (
                <div className="card table-wrap">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th scope="col">Contacto</th>
                                <th scope="col">Teléfono</th>
                                <th scope="col">Asunto</th>
                                <th scope="col">Recibido</th>
                                <th scope="col">Estado</th>
                            </tr>
                        </thead>
                        <tbody>
                            {leads.map((lead) => (
                                <tr key={lead.id}>
                                    <td>
                                        <div className="table-contact">
                                            <strong>{lead.name}</strong>
                                            <a href={`mailto:${lead.email}`}>{lead.email}</a>
                                        </div>
                                    </td>
                                    <td>
                                        <a href={`tel:${lead.phone.replace(/\s+/g, '')}`}>
                                            {lead.phone}
                                        </a>
                                    </td>
                                    <td>{lead.subject}</td>
                                    <td>{formatDate(lead.created_at)}</td>
                                    <td>
                                        <select
                                            className={`status-select status-select--${lead.status}`}
                                            value={lead.status}
                                            onChange={(event) =>
                                                void handleStatusChange(
                                                    lead,
                                                    event.target.value as LeadStatus
                                                )
                                            }
                                            disabled={updatingId === lead.id}
                                            aria-label={`Estado de ${lead.name}`}
                                        >
                                            {LEAD_STATUSES.map((status) => (
                                                <option key={status.value} value={status.value}>
                                                    {status.label}
                                                </option>
                                            ))}
                                        </select>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </>
    );
}
