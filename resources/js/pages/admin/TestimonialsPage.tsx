import { useEffect, useState, type FormEvent } from 'react';
import { EmptyState } from '../../components/EmptyState';
import { Icon } from '../../components/Icon';
import { LoadingState } from '../../components/LoadingState';
import { TESTIMONIAL_SERVICES, TESTIMONIAL_STATUSES } from '../../constants';
import { useAuth } from '../../context/AuthContext';
import { api, getApiError, getFieldErrors } from '../../lib/api';
import { formatDate } from '../../lib/format';
import type { AdminTestimonial, TestimonialService, TestimonialStatus } from '../../types';

type Filter = 'todos' | TestimonialStatus;

const FILTERS: { value: Filter; label: string }[] = [
    { value: 'pendiente', label: 'Pendientes' },
    { value: 'aprobado', label: 'Aprobados' },
    { value: 'rechazado', label: 'Rechazados' },
    { value: 'todos', label: 'Todos' },
];

interface EditValues {
    name: string;
    service: TestimonialService;
    rating: number;
    comment: string;
}

const emptyEdit: EditValues = {
    name: '',
    service: 'compra',
    rating: 5,
    comment: '',
};

function serviceLabel(service: TestimonialService): string {
    return (
        TESTIMONIAL_SERVICES.find((item) => item.value === service)?.label ?? service
    );
}

function statusLabel(status: TestimonialStatus): string {
    return TESTIMONIAL_STATUSES.find((item) => item.value === status)?.label ?? status;
}

export function AdminTestimonialsPage() {
    const { hasPermission } = useAuth();
    const canUpdate = hasPermission('testimonials.update');
    const canDelete = hasPermission('testimonials.delete');

    const [filter, setFilter] = useState<Filter>('pendiente');
    const [testimonials, setTestimonials] = useState<AdminTestimonial[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
        null
    );
    const [updatingId, setUpdatingId] = useState<number | null>(null);
    const [deletingId, setDeletingId] = useState<number | null>(null);

    const [editing, setEditing] = useState<AdminTestimonial | null>(null);
    const [values, setValues] = useState<EditValues>(emptyEdit);
    const [formErrors, setFormErrors] = useState<Record<string, string>>({});
    const [saving, setSaving] = useState(false);

    async function loadTestimonials() {
        setLoading(true);
        setError('');

        try {
            const { data } = await api.get<AdminTestimonial[]>('/admin/testimonials', {
                params: filter === 'todos' ? {} : { status: filter },
            });

            setTestimonials(data);
        } catch (loadError) {
            setError(getApiError(loadError));
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        void loadTestimonials();
    }, [filter]);

    function openEdit(testimonial: AdminTestimonial) {
        setEditing(testimonial);
        setValues({
            name: testimonial.name,
            service: testimonial.service,
            rating: testimonial.rating,
            comment: testimonial.comment,
        });
        setFormErrors({});
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function closeForm() {
        setEditing(null);
        setValues(emptyEdit);
        setFormErrors({});
    }

    async function handleStatusChange(
        testimonial: AdminTestimonial,
        status: TestimonialStatus
    ) {
        setUpdatingId(testimonial.id);
        setFeedback(null);

        try {
            const { data } = await api.patch<AdminTestimonial>(
                `/admin/testimonials/${testimonial.id}`,
                { status }
            );

            if (filter === 'todos') {
                setTestimonials((current) =>
                    current.map((item) => (item.id === data.id ? data : item))
                );
            } else {
                setTestimonials((current) =>
                    current.filter((item) => item.id !== data.id)
                );
            }

            setFeedback({
                type: 'success',
                text:
                    status === 'aprobado'
                        ? 'Testimonio aprobado y publicado en el sitio.'
                        : 'Testimonio rechazado.',
            });
        } catch (updateError) {
            setFeedback({ type: 'error', text: getApiError(updateError) });
        } finally {
            setUpdatingId(null);
        }
    }

    async function handleDelete(testimonial: AdminTestimonial) {
        const confirmed = window.confirm(
            `¿Eliminar el testimonio de "${testimonial.name}"? Esta acción no se puede deshacer.`
        );

        if (!confirmed) {
            return;
        }

        setDeletingId(testimonial.id);
        setFeedback(null);

        try {
            await api.delete(`/admin/testimonials/${testimonial.id}`);

            setTestimonials((current) =>
                current.filter((item) => item.id !== testimonial.id)
            );

            if (editing?.id === testimonial.id) {
                closeForm();
            }

            setFeedback({ type: 'success', text: 'Testimonio eliminado correctamente.' });
        } catch (deleteError) {
            setFeedback({ type: 'error', text: getApiError(deleteError) });
        } finally {
            setDeletingId(null);
        }
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!editing || saving) {
            return;
        }

        setSaving(true);
        setFormErrors({});
        setFeedback(null);

        try {
            await api.patch(`/admin/testimonials/${editing.id}`, values);
            closeForm();
            setFeedback({ type: 'success', text: 'Testimonio actualizado correctamente.' });
            await loadTestimonials();
        } catch (saveError) {
            const fieldErrors = getFieldErrors(saveError);
            setFormErrors(fieldErrors);

            if (Object.keys(fieldErrors).length === 0) {
                setFeedback({ type: 'error', text: getApiError(saveError) });
            }
        } finally {
            setSaving(false);
        }
    }

    return (
        <>
            <div className="page-head">
                <div>
                    <p className="eyebrow">Dashboard</p>
                    <h1>Testimonios</h1>
                    <p>
                        Revisa, edita y publica las experiencias que los clientes envían desde el
                        sitio.
                    </p>
                </div>
                <span className="count-pill">
                    {testimonials.length}{' '}
                    {testimonials.length === 1 ? 'testimonio' : 'testimonios'}
                </span>
            </div>

            {feedback && (
                <div className={`alert alert--${feedback.type}`} role="status">
                    <span>{feedback.text}</span>
                </div>
            )}

            <div className="filter-tabs" role="group" aria-label="Filtrar testimonios por estado">
                {FILTERS.map((option) => (
                    <button
                        key={option.value}
                        type="button"
                        className={`filter-button${filter === option.value ? ' is-active' : ''}`}
                        onClick={() => setFilter(option.value)}
                        aria-pressed={filter === option.value}
                    >
                        {option.label}
                    </button>
                ))}
            </div>

            {editing && canUpdate && (
                <div className="card property-form-card">
                    <div className="card-heading">
                        <h2>Editar testimonio</h2>
                        <p>Ajusta el texto antes de publicarlo o corrige datos visibles.</p>
                    </div>

                    <form className="property-form" onSubmit={handleSubmit} noValidate>
                        <div className="field">
                            <label htmlFor="testimonial-edit-name">Nombre</label>
                            <input
                                id="testimonial-edit-name"
                                type="text"
                                value={values.name}
                                onChange={(event) =>
                                    setValues((current) => ({
                                        ...current,
                                        name: event.target.value,
                                    }))
                                }
                                aria-invalid={Boolean(formErrors.name)}
                            />
                            {formErrors.name && <p className="field-error">{formErrors.name}</p>}
                        </div>

                        <div className="field">
                            <label htmlFor="testimonial-edit-service">Servicio</label>
                            <select
                                id="testimonial-edit-service"
                                value={values.service}
                                onChange={(event) =>
                                    setValues((current) => ({
                                        ...current,
                                        service: event.target.value as TestimonialService,
                                    }))
                                }
                                aria-invalid={Boolean(formErrors.service)}
                            >
                                {TESTIMONIAL_SERVICES.map((service) => (
                                    <option key={service.value} value={service.value}>
                                        {service.label}
                                    </option>
                                ))}
                            </select>
                            {formErrors.service && (
                                <p className="field-error">{formErrors.service}</p>
                            )}
                        </div>

                        <div className="field">
                            <label htmlFor="testimonial-edit-rating">Calificación</label>
                            <select
                                id="testimonial-edit-rating"
                                value={values.rating}
                                onChange={(event) =>
                                    setValues((current) => ({
                                        ...current,
                                        rating: Number(event.target.value),
                                    }))
                                }
                                aria-invalid={Boolean(formErrors.rating)}
                            >
                                {[5, 4, 3, 2, 1].map((rating) => (
                                    <option key={rating} value={rating}>
                                        {rating} {rating === 1 ? 'estrella' : 'estrellas'}
                                    </option>
                                ))}
                            </select>
                            {formErrors.rating && (
                                <p className="field-error">{formErrors.rating}</p>
                            )}
                        </div>

                        <div className="field field--full">
                            <label htmlFor="testimonial-edit-comment">Comentario</label>
                            <textarea
                                id="testimonial-edit-comment"
                                rows={5}
                                minLength={20}
                                maxLength={1000}
                                value={values.comment}
                                onChange={(event) =>
                                    setValues((current) => ({
                                        ...current,
                                        comment: event.target.value,
                                    }))
                                }
                                aria-invalid={Boolean(formErrors.comment)}
                            />
                            {formErrors.comment && (
                                <p className="field-error">{formErrors.comment}</p>
                            )}
                        </div>

                        <div className="form-actions field--full">
                            <button
                                type="submit"
                                className="btn btn--primary"
                                disabled={saving}
                            >
                                {saving ? 'Guardando...' : 'Guardar cambios'}
                            </button>
                            <button
                                type="button"
                                className="btn btn--ghost"
                                onClick={closeForm}
                                disabled={saving}
                            >
                                Cancelar
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {loading && <LoadingState text="Cargando testimonios..." />}

            {!loading && error && (
                <div className="alert alert--error">
                    <span>{error}</span>
                    <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => void loadTestimonials()}
                    >
                        Reintentar
                    </button>
                </div>
            )}

            {!loading && !error && testimonials.length === 0 && (
                <EmptyState
                    icon="users"
                    title="No hay testimonios en este estado"
                    text={
                        filter === 'pendiente'
                            ? 'Cuando un cliente envíe su experiencia aparecerá aquí para revisión.'
                            : 'Prueba con otro filtro para ver los testimonios disponibles.'
                    }
                />
            )}

            {!loading && !error && testimonials.length > 0 && (
                <div className="card table-wrap">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th scope="col">Cliente</th>
                                <th scope="col">Servicio</th>
                                <th scope="col">Calificación</th>
                                <th scope="col">Comentario</th>
                                <th scope="col">Recibido</th>
                                <th scope="col">Estado</th>
                                <th scope="col">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {testimonials.map((testimonial) => (
                                <tr key={testimonial.id}>
                                    <td>
                                        <div className="table-contact">
                                            <strong>{testimonial.name}</strong>
                                            <a href={`mailto:${testimonial.email}`}>
                                                {testimonial.email}
                                            </a>
                                            {testimonial.phone && (
                                                <a
                                                    href={`tel:${testimonial.phone.replace(/\s+/g, '')}`}
                                                >
                                                    {testimonial.phone}
                                                </a>
                                            )}
                                        </div>
                                    </td>
                                    <td>{serviceLabel(testimonial.service)}</td>
                                    <td>
                                        <span
                                            className="table-rating"
                                            aria-label={`${testimonial.rating} de 5 estrellas`}
                                        >
                                            <span aria-hidden="true">
                                                {'★'.repeat(testimonial.rating)}
                                            </span>
                                            <span className="table-rating__empty" aria-hidden="true">
                                                {'★'.repeat(5 - testimonial.rating)}
                                            </span>
                                        </span>
                                    </td>
                                    <td>
                                        <p className="table-comment" title={testimonial.comment}>
                                            {testimonial.comment}
                                        </p>
                                    </td>
                                    <td>{formatDate(testimonial.created_at)}</td>
                                    <td>
                                        <span
                                            className={`status-badge status-badge--${testimonial.status}`}
                                        >
                                            {statusLabel(testimonial.status)}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="table-actions">
                                            {canUpdate && testimonial.status !== 'aprobado' && (
                                                <button
                                                    type="button"
                                                    className="btn btn--primary btn--sm"
                                                    onClick={() =>
                                                        void handleStatusChange(
                                                            testimonial,
                                                            'aprobado'
                                                        )
                                                    }
                                                    disabled={updatingId === testimonial.id}
                                                >
                                                    <Icon name="check" size={16} />
                                                    Aprobar
                                                </button>
                                            )}

                                            {canUpdate && testimonial.status !== 'rechazado' && (
                                                <button
                                                    type="button"
                                                    className="btn btn--ghost btn--sm"
                                                    onClick={() =>
                                                        void handleStatusChange(
                                                            testimonial,
                                                            'rechazado'
                                                        )
                                                    }
                                                    disabled={updatingId === testimonial.id}
                                                >
                                                    <Icon name="close" size={16} />
                                                    Rechazar
                                                </button>
                                            )}

                                            {canUpdate && (
                                                <button
                                                    type="button"
                                                    className="btn btn--ghost btn--sm"
                                                    onClick={() => openEdit(testimonial)}
                                                >
                                                    <Icon name="edit" size={16} />
                                                    Editar
                                                </button>
                                            )}

                                            {canDelete && (
                                                <button
                                                    type="button"
                                                    className="btn btn--ghost btn--sm"
                                                    onClick={() => void handleDelete(testimonial)}
                                                    disabled={deletingId === testimonial.id}
                                                >
                                                    <Icon name="trash" size={16} />
                                                    Eliminar
                                                </button>
                                            )}
                                        </div>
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
