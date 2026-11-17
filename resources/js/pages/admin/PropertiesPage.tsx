import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { EmptyState } from '../../components/EmptyState';
import { Icon } from '../../components/Icon';
import { LoadingState } from '../../components/LoadingState';
import { OPERATION_LABELS, PROPERTY_TYPES } from '../../constants';
import { useAuth } from '../../context/AuthContext';
import { api, getApiError, getFieldErrors } from '../../lib/api';
import { formatDate, formatPrice } from '../../lib/format';
import type { Operation, Property } from '../../types';

interface FormValues {
    title: string;
    description: string;
    operation: Operation;
    property_type: string;
    price: string;
    location: string;
    bedrooms: string;
    bathrooms: string;
    area: string;
}

const emptyForm: FormValues = {
    title: '',
    description: '',
    operation: 'venta',
    property_type: 'Casa',
    price: '',
    location: '',
    bedrooms: '',
    bathrooms: '',
    area: '',
};

function toFormValues(property: Property): FormValues {
    return {
        title: property.title,
        description: property.description,
        operation: property.operation,
        property_type: property.property_type,
        price: property.price,
        location: property.location,
        bedrooms: property.bedrooms === null ? '' : String(property.bedrooms),
        bathrooms: property.bathrooms === null ? '' : String(property.bathrooms),
        area: property.area === null ? '' : String(property.area),
    };
}

export function AdminPropertiesPage() {
    const { hasPermission } = useAuth();
    const [properties, setProperties] = useState<Property[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
        null
    );
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState<Property | null>(null);
    const [values, setValues] = useState<FormValues>(emptyForm);
    const [image, setImage] = useState<File | null>(null);
    const [removeImage, setRemoveImage] = useState(false);
    const [preview, setPreview] = useState<string | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const canCreate = hasPermission('properties.create');
    const canUpdate = hasPermission('properties.update');
    const canDelete = hasPermission('properties.delete');

    async function loadProperties() {
        setLoading(true);
        setError('');

        try {
            const { data } = await api.get<Property[]>('/admin/properties');
            setProperties(data);
        } catch (loadError) {
            setError(getApiError(loadError));
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        void loadProperties();
    }, []);

    useEffect(() => {
        if (!image) {
            setPreview(null);

            return;
        }

        const url = URL.createObjectURL(image);
        setPreview(url);

        return () => URL.revokeObjectURL(url);
    }, [image]);

    function updateField<K extends keyof FormValues>(field: K, value: FormValues[K]) {
        setValues((current) => ({ ...current, [field]: value }));
    }

    function resetForm() {
        setValues(emptyForm);
        setImage(null);
        setRemoveImage(false);
        setEditing(null);
        setErrors({});

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }

    function openCreate() {
        resetForm();
        setFeedback(null);
        setShowForm(true);
    }

    function openEdit(property: Property) {
        setEditing(property);
        setValues(toFormValues(property));
        setImage(null);
        setRemoveImage(false);
        setErrors({});
        setFeedback(null);
        setShowForm(true);
    }

    function closeForm() {
        resetForm();
        setShowForm(false);
    }

    function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
        setImage(event.target.files?.[0] ?? null);
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (saving) {
            return;
        }

        setSaving(true);
        setErrors({});
        setFeedback(null);

        const formData = new FormData();
        formData.append('title', values.title);
        formData.append('description', values.description);
        formData.append('operation', values.operation);
        formData.append('property_type', values.property_type);
        formData.append('price', values.price);
        formData.append('location', values.location);

        if (values.bedrooms !== '') {
            formData.append('bedrooms', values.bedrooms);
        }

        if (values.bathrooms !== '') {
            formData.append('bathrooms', values.bathrooms);
        }

        if (values.area !== '') {
            formData.append('area', values.area);
        }

        if (image) {
            formData.append('image', image);
        }

        if (editing && removeImage && !image) {
            formData.append('remove_image', '1');
        }

        const wasEditing = Boolean(editing);

        try {
            if (editing) {
                formData.append('_method', 'PUT');
                await api.post(`/admin/properties/${editing.id}`, formData);
            } else {
                await api.post('/admin/properties', formData);
            }

            closeForm();
            setFeedback({
                type: 'success',
                text: wasEditing
                    ? 'Propiedad actualizada correctamente.'
                    : 'Propiedad publicada correctamente.',
            });
            await loadProperties();
        } catch (saveError) {
            const fieldErrors = getFieldErrors(saveError);
            setErrors(fieldErrors);
            setFeedback(
                Object.keys(fieldErrors).length > 0
                    ? null
                    : { type: 'error', text: getApiError(saveError) }
            );
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(property: Property) {
        const confirmed = window.confirm(
            `¿Eliminar "${property.title}"? Esta acción no se puede deshacer.`
        );

        if (!confirmed) {
            return;
        }

        setDeletingId(property.id);
        setFeedback(null);

        try {
            await api.delete(`/admin/properties/${property.id}`);
            setFeedback({ type: 'success', text: 'Propiedad eliminada correctamente.' });
            await loadProperties();
        } catch (deleteError) {
            setFeedback({ type: 'error', text: getApiError(deleteError) });
        } finally {
            setDeletingId(null);
        }
    }

    const currentImage = editing && !removeImage && !image ? editing.image_url : null;

    return (
        <>
            <div className="page-head">
                <div>
                    <p className="eyebrow">Dashboard</p>
                    <h1>Propiedades</h1>
                    <p>Agrega, edita o quita los inmuebles que se muestran en el sitio.</p>
                </div>
                {canCreate && (
                    <button
                        type="button"
                        className="btn btn--primary"
                        onClick={() => (showForm ? closeForm() : openCreate())}
                    >
                        <Icon name={showForm ? 'close' : 'plus'} size={18} />
                        {showForm ? 'Cerrar formulario' : 'Agregar propiedad'}
                    </button>
                )}
            </div>

            {feedback && (
                <div className={`alert alert--${feedback.type}`} role="status">
                    <span>{feedback.text}</span>
                </div>
            )}

            {showForm && (
                <div className="card property-form-card">
                    <div className="card-heading">
                        <h2>{editing ? 'Editar propiedad' : 'Nueva propiedad'}</h2>
                        <p>
                            {editing
                                ? 'Actualiza la información del inmueble y guarda los cambios.'
                                : 'Completa la información y publica el inmueble en el sitio.'}
                        </p>
                    </div>

                    <form className="property-form" onSubmit={handleSubmit} noValidate>
                        <div className="field field--full">
                            <label htmlFor="property-title">Título</label>
                            <input
                                id="property-title"
                                type="text"
                                value={values.title}
                                onChange={(event) => updateField('title', event.target.value)}
                                placeholder="Ej. Casa moderna con jardín"
                            />
                            {errors.title && <p className="field-error">{errors.title}</p>}
                        </div>

                        <div className="field field--full">
                            <label htmlFor="property-description">Descripción</label>
                            <textarea
                                id="property-description"
                                rows={4}
                                value={values.description}
                                onChange={(event) =>
                                    updateField('description', event.target.value)
                                }
                                placeholder="Describe los espacios, acabados y lo que hace especial a esta propiedad."
                            />
                            {errors.description && (
                                <p className="field-error">{errors.description}</p>
                            )}
                        </div>

                        <div className="field">
                            <label htmlFor="property-operation">Operación</label>
                            <select
                                id="property-operation"
                                value={values.operation}
                                onChange={(event) =>
                                    updateField('operation', event.target.value as Operation)
                                }
                            >
                                <option value="venta">Venta</option>
                                <option value="renta">Renta</option>
                            </select>
                            {errors.operation && (
                                <p className="field-error">{errors.operation}</p>
                            )}
                        </div>

                        <div className="field">
                            <label htmlFor="property-type">Tipo de inmueble</label>
                            <select
                                id="property-type"
                                value={values.property_type}
                                onChange={(event) =>
                                    updateField('property_type', event.target.value)
                                }
                            >
                                {PROPERTY_TYPES.map((type) => (
                                    <option key={type} value={type}>
                                        {type}
                                    </option>
                                ))}
                            </select>
                            {errors.property_type && (
                                <p className="field-error">{errors.property_type}</p>
                            )}
                        </div>

                        <div className="field">
                            <label htmlFor="property-price">Precio (MXN)</label>
                            <input
                                id="property-price"
                                type="number"
                                min="0"
                                step="1000"
                                value={values.price}
                                onChange={(event) => updateField('price', event.target.value)}
                                placeholder="2500000"
                            />
                            {errors.price && <p className="field-error">{errors.price}</p>}
                        </div>

                        <div className="field">
                            <label htmlFor="property-location">Ubicación</label>
                            <input
                                id="property-location"
                                type="text"
                                value={values.location}
                                onChange={(event) => updateField('location', event.target.value)}
                                placeholder="Ej. Zapopan, Jalisco"
                            />
                            {errors.location && <p className="field-error">{errors.location}</p>}
                        </div>

                        <div className="field">
                            <label htmlFor="property-bedrooms">Recámaras</label>
                            <input
                                id="property-bedrooms"
                                type="number"
                                min="0"
                                value={values.bedrooms}
                                onChange={(event) => updateField('bedrooms', event.target.value)}
                                placeholder="3"
                            />
                            {errors.bedrooms && (
                                <p className="field-error">{errors.bedrooms}</p>
                            )}
                        </div>

                        <div className="field">
                            <label htmlFor="property-bathrooms">Baños</label>
                            <input
                                id="property-bathrooms"
                                type="number"
                                min="0"
                                value={values.bathrooms}
                                onChange={(event) => updateField('bathrooms', event.target.value)}
                                placeholder="2"
                            />
                            {errors.bathrooms && (
                                <p className="field-error">{errors.bathrooms}</p>
                            )}
                        </div>

                        <div className="field">
                            <label htmlFor="property-area">Superficie (m²)</label>
                            <input
                                id="property-area"
                                type="number"
                                min="0"
                                value={values.area}
                                onChange={(event) => updateField('area', event.target.value)}
                                placeholder="120"
                            />
                            {errors.area && <p className="field-error">{errors.area}</p>}
                        </div>

                        <div className="field field--full">
                            <label htmlFor="property-image">
                                {editing ? 'Reemplazar imagen' : 'Imagen'}
                            </label>
                            <input
                                id="property-image"
                                ref={fileInputRef}
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handleImageChange}
                            />
                            <p className="form-hint">JPG, PNG o WEBP. Máximo 4 MB.</p>
                            {errors.image && <p className="field-error">{errors.image}</p>}

                            {editing && editing.image_url && !image && (
                                <label className="checkbox-line">
                                    <input
                                        type="checkbox"
                                        checked={removeImage}
                                        onChange={(event) =>
                                            setRemoveImage(event.target.checked)
                                        }
                                    />
                                    <span>Quitar la imagen actual</span>
                                </label>
                            )}

                            {preview && (
                                <img
                                    src={preview}
                                    alt="Vista previa de la nueva imagen"
                                    className="image-preview"
                                />
                            )}

                            {currentImage && (
                                <div className="image-preview-block">
                                    <span className="form-hint">Imagen actual</span>
                                    <img
                                        src={currentImage}
                                        alt="Imagen actual de la propiedad"
                                        className="image-preview"
                                    />
                                </div>
                            )}
                        </div>

                        <div className="form-actions field--full">
                            <button
                                type="submit"
                                className="btn btn--primary"
                                disabled={saving}
                            >
                                {saving
                                    ? 'Guardando...'
                                    : editing
                                      ? 'Guardar cambios'
                                      : 'Publicar propiedad'}
                            </button>
                            <button
                                type="button"
                                className="btn btn--ghost"
                                onClick={closeForm}
                            >
                                Cancelar
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {loading && <LoadingState text="Cargando propiedades..." />}

            {!loading && error && (
                <div className="alert alert--error">
                    <span>{error}</span>
                    <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => void loadProperties()}
                    >
                        Reintentar
                    </button>
                </div>
            )}

            {!loading && !error && properties.length === 0 && (
                <EmptyState
                    icon="building"
                    title="Todavía no hay propiedades"
                    text="Agrega la primera propiedad para que aparezca en el sitio."
                />
            )}

            {!loading && !error && properties.length > 0 && (
                <div className="card table-wrap">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th scope="col">Propiedad</th>
                                <th scope="col">Operación</th>
                                <th scope="col">Tipo</th>
                                <th scope="col">Precio</th>
                                <th scope="col">Publicada</th>
                                {(canUpdate || canDelete) && (
                                    <th scope="col">
                                        <span className="sr-only">Acciones</span>
                                    </th>
                                )}
                            </tr>
                        </thead>
                        <tbody>
                            {properties.map((property) => (
                                <tr key={property.id}>
                                    <td>
                                        <div className="table-property">
                                            {property.image_url ? (
                                                <img
                                                    src={property.image_url}
                                                    alt=""
                                                    className="table-property__img"
                                                    onError={(event) => {
                                                        event.currentTarget.style.display = 'none';
                                                    }}
                                                />
                                            ) : (
                                                <span className="table-property__placeholder">
                                                    <Icon name="home" size={18} />
                                                </span>
                                            )}
                                            <div>
                                                <strong>{property.title}</strong>
                                                <span>{property.location}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`badge badge--${property.operation}`}>
                                            {OPERATION_LABELS[property.operation]}
                                        </span>
                                    </td>
                                    <td>{property.property_type}</td>
                                    <td>{formatPrice(property.price)}</td>
                                    <td>{formatDate(property.created_at)}</td>
                                    {(canUpdate || canDelete) && (
                                        <td>
                                            <div className="table-actions">
                                                {canUpdate && (
                                                    <button
                                                        type="button"
                                                        className="btn btn--ghost btn--sm"
                                                        onClick={() => openEdit(property)}
                                                        aria-label={`Editar ${property.title}`}
                                                    >
                                                        <Icon name="edit" size={16} />
                                                        Editar
                                                    </button>
                                                )}
                                                {canDelete && (
                                                    <button
                                                        type="button"
                                                        className="btn btn--danger btn--sm"
                                                        onClick={() => void handleDelete(property)}
                                                        disabled={deletingId === property.id}
                                                        aria-label={`Eliminar ${property.title}`}
                                                    >
                                                        <Icon name="trash" size={16} />
                                                        {deletingId === property.id
                                                            ? 'Eliminando...'
                                                            : 'Eliminar'}
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </>
    );
}
