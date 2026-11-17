import { useEffect, useState, type FormEvent } from 'react';
import { EmptyState } from '../../components/EmptyState';
import { Icon } from '../../components/Icon';
import { LoadingState } from '../../components/LoadingState';
import { useAuth } from '../../context/AuthContext';
import { api, getApiError, getFieldErrors } from '../../lib/api';
import type { Permission, Role, RolesResponse } from '../../types';

interface FormValues {
    name: string;
    slug: string;
    permissions: number[];
}

const emptyForm: FormValues = {
    name: '',
    slug: '',
    permissions: [],
};

const PERMISSION_GROUPS: { key: string; label: string }[] = [
    { key: 'properties', label: 'Propiedades' },
    { key: 'leads', label: 'Embudo de ventas' },
    { key: 'stats', label: 'Estadísticas' },
    { key: 'users', label: 'Usuarios' },
    { key: 'roles', label: 'Roles y permisos' },
];

function slugify(value: string): string {
    return value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 80);
}

export function AdminRolesPage() {
    const { hasPermission, hasRole, user } = useAuth();
    const [roles, setRoles] = useState<Role[]>([]);
    const [permissions, setPermissions] = useState<Permission[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
        null
    );
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState<Role | null>(null);
    const [values, setValues] = useState<FormValues>(emptyForm);
    const [slugTouched, setSlugTouched] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);

    const canManage = hasPermission('roles.manage');

    async function loadData() {
        setLoading(true);
        setError('');

        try {
            const { data } = await api.get<RolesResponse>('/admin/roles');
            setRoles(data.roles);
            setPermissions(data.permissions);
        } catch (loadError) {
            setError(getApiError(loadError));
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        void loadData();
    }, []);

    function updateField<K extends keyof FormValues>(field: K, value: FormValues[K]) {
        setValues((current) => ({ ...current, [field]: value }));
    }

    function handleNameChange(value: string) {
        setValues((current) => ({
            ...current,
            name: value,
            slug: !editing && !slugTouched ? slugify(value) : current.slug,
        }));
    }

    function togglePermission(permissionId: number) {
        setValues((current) => ({
            ...current,
            permissions: current.permissions.includes(permissionId)
                ? current.permissions.filter((id) => id !== permissionId)
                : [...current.permissions, permissionId],
        }));
    }

    function toggleGroup(groupKey: string) {
        const groupIds = permissions
            .filter((permission) => permission.slug.startsWith(`${groupKey}.`))
            .map((permission) => permission.id);
        const allSelected = groupIds.every((id) => values.permissions.includes(id));

        setValues((current) => ({
            ...current,
            permissions: allSelected
                ? current.permissions.filter((id) => !groupIds.includes(id))
                : [...new Set([...current.permissions, ...groupIds])],
        }));
    }

    function openCreate() {
        setEditing(null);
        setValues(emptyForm);
        setSlugTouched(false);
        setErrors({});
        setFeedback(null);
        setShowForm(true);
    }

    function openEdit(role: Role) {
        setEditing(role);
        setValues({
            name: role.name,
            slug: role.slug,
            permissions: role.permissions.map((permission) => permission.id),
        });
        setSlugTouched(true);
        setErrors({});
        setFeedback(null);
        setShowForm(true);
    }

    function closeForm() {
        setShowForm(false);
        setEditing(null);
        setValues(emptyForm);
        setSlugTouched(false);
        setErrors({});
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (saving) {
            return;
        }

        setSaving(true);
        setErrors({});
        setFeedback(null);

        const payload = {
            name: values.name,
            slug: values.slug,
            permissions: values.permissions,
        };

        const wasEditing = Boolean(editing);

        try {
            if (editing) {
                await api.put(`/admin/roles/${editing.id}`, payload);
            } else {
                await api.post('/admin/roles', payload);
            }

            closeForm();
            setFeedback({
                type: 'success',
                text: wasEditing ? 'Rol actualizado correctamente.' : 'Rol creado correctamente.',
            });
            await loadData();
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

    async function handleDelete(role: Role) {
        const confirmed = window.confirm(
            `¿Eliminar el rol "${role.name}"? Esta acción no se puede deshacer.`
        );

        if (!confirmed) {
            return;
        }

        setDeletingId(role.id);
        setFeedback(null);

        try {
            await api.delete(`/admin/roles/${role.id}`);
            setFeedback({ type: 'success', text: 'Rol eliminado correctamente.' });
            await loadData();
        } catch (deleteError) {
            setFeedback({ type: 'error', text: getApiError(deleteError) });
        } finally {
            setDeletingId(null);
        }
    }

    return (
        <>
            <div className="page-head">
                <div>
                    <p className="eyebrow">Dashboard</p>
                    <h1>Roles y permisos</h1>
                    <p>Define qué puede hacer cada tipo de cuenta dentro del dashboard.</p>
                </div>
                {canManage && (
                    <button
                        type="button"
                        className="btn btn--primary"
                        onClick={() => (showForm ? closeForm() : openCreate())}
                    >
                        <Icon name={showForm ? 'close' : 'plus'} size={18} />
                        {showForm ? 'Cerrar formulario' : 'Agregar rol'}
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
                        <h2>{editing ? 'Editar rol' : 'Nuevo rol'}</h2>
                        <p>Marca los permisos que tendrá este rol.</p>
                    </div>

                    <form className="property-form" onSubmit={handleSubmit} noValidate>
                        <div className="field">
                            <label htmlFor="role-name">Nombre</label>
                            <input
                                id="role-name"
                                type="text"
                                value={values.name}
                                onChange={(event) => handleNameChange(event.target.value)}
                                placeholder="Ej. Coordinador de ventas"
                            />
                            {errors.name && <p className="field-error">{errors.name}</p>}
                        </div>

                        <div className="field">
                            <label htmlFor="role-slug">Identificador</label>
                            <input
                                id="role-slug"
                                type="text"
                                value={values.slug}
                                onChange={(event) => {
                                    setSlugTouched(true);
                                    updateField('slug', slugify(event.target.value));
                                }}
                                placeholder="coordinador_ventas"
                                disabled={editing?.slug === 'admin'}
                            />
                            <p className="form-hint">
                                Solo letras, números y guiones bajos. Se usa internamente.
                            </p>
                            {errors.slug && <p className="field-error">{errors.slug}</p>}
                        </div>

                        <div className="field field--full">
                            <label>Permisos</label>

                            {PERMISSION_GROUPS.map((group) => {
                                const groupPermissions = permissions.filter((permission) =>
                                    permission.slug.startsWith(`${group.key}.`)
                                );

                                if (groupPermissions.length === 0) {
                                    return null;
                                }

                                const allSelected = groupPermissions.every((permission) =>
                                    values.permissions.includes(permission.id)
                                );

                                return (
                                    <div className="permission-group" key={group.key}>
                                        <div className="permission-group__head">
                                            <h3>{group.label}</h3>
                                            <button
                                                type="button"
                                                className="btn btn--ghost btn--sm"
                                                onClick={() => toggleGroup(group.key)}
                                            >
                                                {allSelected ? 'Quitar todos' : 'Seleccionar todos'}
                                            </button>
                                        </div>
                                        <div className="permission-grid">
                                            {groupPermissions.map((permission) => (
                                                <label
                                                    className="permission-option"
                                                    key={permission.id}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={values.permissions.includes(
                                                            permission.id
                                                        )}
                                                        onChange={() =>
                                                            togglePermission(permission.id)
                                                        }
                                                    />
                                                    <span>{permission.name}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}

                            {errors.permissions && (
                                <p className="field-error">{errors.permissions}</p>
                            )}
                        </div>

                        <div className="form-actions field--full">
                            <button type="submit" className="btn btn--primary" disabled={saving}>
                                {saving
                                    ? 'Guardando...'
                                    : editing
                                      ? 'Guardar cambios'
                                      : 'Crear rol'}
                            </button>
                            <button type="button" className="btn btn--ghost" onClick={closeForm}>
                                Cancelar
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {loading && <LoadingState text="Cargando roles..." />}

            {!loading && error && (
                <div className="alert alert--error">
                    <span>{error}</span>
                    <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => void loadData()}
                    >
                        Reintentar
                    </button>
                </div>
            )}

            {!loading && !error && roles.length === 0 && (
                <EmptyState
                    icon="shield"
                    title="Todavía no hay roles"
                    text="Crea el primer rol para organizar los permisos de tu equipo."
                />
            )}

            {!loading && !error && roles.length > 0 && (
                <div className="role-list">
                    {roles.map((role) => {
                        const isAdminRole = role.slug === 'admin';
                        const assigned = (role.users_count ?? 0) > 0;
                        const cannotDelete = isAdminRole || assigned;
                        const isOwnRole = user?.roles.includes(role.slug) ?? false;
                        const cannotEdit =
                            (!hasRole('admin') && isOwnRole) ||
                            (isAdminRole && !hasRole('admin'));

                        return (
                            <article className="card role-card" key={role.id}>
                                <div className="role-card__head">
                                    <div>
                                        <div className="role-card__title">
                                            <h2>{role.name}</h2>
                                            <span
                                                className={`role-badge role-badge--${role.slug}`}
                                            >
                                                {role.slug}
                                            </span>
                                        </div>
                                        <p className="role-card__meta">
                                            {role.permissions.length}{' '}
                                            {role.permissions.length === 1
                                                ? 'permiso'
                                                : 'permisos'}{' '}
                                            · {role.users_count ?? 0}{' '}
                                            {(role.users_count ?? 0) === 1
                                                ? 'usuario'
                                                : 'usuarios'}
                                        </p>
                                    </div>

                                    {canManage && (
                                        <div className="table-actions">
                                            <button
                                                type="button"
                                                className="btn btn--ghost btn--sm"
                                                onClick={() => openEdit(role)}
                                                disabled={cannotEdit}
                                                title={
                                                    isAdminRole && !hasRole('admin')
                                                        ? 'Solo un administrador puede modificar el rol administrador.'
                                                        : cannotEdit
                                                          ? 'No puedes modificar un rol que tienes asignado.'
                                                          : undefined
                                                }
                                            >
                                                <Icon name="edit" size={16} />
                                                Editar
                                            </button>
                                            <button
                                                type="button"
                                                className="btn btn--danger btn--sm"
                                                onClick={() => void handleDelete(role)}
                                                disabled={
                                                    cannotDelete || deletingId === role.id
                                                }
                                                title={
                                                    isAdminRole
                                                        ? 'El rol administrador no se puede eliminar.'
                                                        : assigned
                                                          ? 'Reasigna a sus usuarios antes de eliminarlo.'
                                                          : undefined
                                                }
                                            >
                                                <Icon name="trash" size={16} />
                                                {deletingId === role.id
                                                    ? 'Eliminando...'
                                                    : 'Eliminar'}
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {role.permissions.length === 0 ? (
                                    <p className="muted-text">Este rol no tiene permisos.</p>
                                ) : (
                                    <div className="role-card__permissions">
                                        {role.permissions.map((permission) => (
                                            <span className="chip" key={permission.id}>
                                                {permission.name}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </article>
                        );
                    })}
                </div>
            )}
        </>
    );
}
