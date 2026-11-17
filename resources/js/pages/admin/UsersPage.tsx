import { useEffect, useState, type FormEvent } from 'react';
import { EmptyState } from '../../components/EmptyState';
import { Icon } from '../../components/Icon';
import { LoadingState } from '../../components/LoadingState';
import { useAuth } from '../../context/AuthContext';
import { api, getApiError, getFieldErrors } from '../../lib/api';
import { formatDate } from '../../lib/format';
import type { AdminUser, Role, RolesResponse } from '../../types';

interface FormValues {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    roles: number[];
}

const emptyForm: FormValues = {
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    roles: [],
};

export function AdminUsersPage() {
    const { user: currentUser, hasPermission, hasRole } = useAuth();
    const [users, setUsers] = useState<AdminUser[]>([]);
    const [roles, setRoles] = useState<Role[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
        null
    );
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState<AdminUser | null>(null);
    const [values, setValues] = useState<FormValues>(emptyForm);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);

    const canCreate = hasPermission('users.create');
    const canUpdate = hasPermission('users.update');
    const canDelete = hasPermission('users.delete');
    const canAssignAdmin = hasRole('admin');
    const rolesLocked = editing?.id === currentUser?.id && !canAssignAdmin;

    async function loadData() {
        setLoading(true);
        setError('');

        try {
            const [usersResponse, rolesResponse] = await Promise.all([
                api.get<AdminUser[]>('/admin/users'),
                api.get<RolesResponse>('/admin/roles'),
            ]);

            setUsers(usersResponse.data);
            setRoles(rolesResponse.data.roles);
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

    function toggleRole(roleId: number) {
        setValues((current) => ({
            ...current,
            roles: current.roles.includes(roleId)
                ? current.roles.filter((id) => id !== roleId)
                : [...current.roles, roleId],
        }));
    }

    function openCreate() {
        setEditing(null);
        setValues(emptyForm);
        setErrors({});
        setFeedback(null);
        setShowForm(true);
    }

    function openEdit(user: AdminUser) {
        setEditing(user);
        setValues({
            name: user.name,
            email: user.email,
            password: '',
            password_confirmation: '',
            roles: user.roles.map((role) => role.id),
        });
        setErrors({});
        setFeedback(null);
        setShowForm(true);
    }

    function closeForm() {
        setShowForm(false);
        setEditing(null);
        setValues(emptyForm);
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

        const payload: Record<string, unknown> = {
            name: values.name,
            email: values.email,
            roles: values.roles,
        };

        if (values.password !== '' || !editing) {
            payload.password = values.password;
            payload.password_confirmation = values.password_confirmation;
        }

        const wasEditing = Boolean(editing);

        try {
            if (editing) {
                await api.put(`/admin/users/${editing.id}`, payload);
            } else {
                await api.post('/admin/users', payload);
            }

            closeForm();
            setFeedback({
                type: 'success',
                text: wasEditing
                    ? 'Usuario actualizado correctamente.'
                    : 'Usuario creado correctamente.',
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

    async function handleDelete(user: AdminUser) {
        const confirmed = window.confirm(
            `¿Eliminar a "${user.name}"? Esta acción no se puede deshacer.`
        );

        if (!confirmed) {
            return;
        }

        setDeletingId(user.id);
        setFeedback(null);

        try {
            await api.delete(`/admin/users/${user.id}`);
            setFeedback({ type: 'success', text: 'Usuario eliminado correctamente.' });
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
                    <h1>Usuarios</h1>
                    <p>Crea cuentas para tu equipo y asigna los roles que necesiten.</p>
                </div>
                {canCreate && (
                    <button
                        type="button"
                        className="btn btn--primary"
                        onClick={() => (showForm ? closeForm() : openCreate())}
                    >
                        <Icon name={showForm ? 'close' : 'plus'} size={18} />
                        {showForm ? 'Cerrar formulario' : 'Agregar usuario'}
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
                        <h2>{editing ? 'Editar usuario' : 'Nuevo usuario'}</h2>
                        <p>
                            {editing
                                ? 'Actualiza los datos y los roles de esta cuenta.'
                                : 'La cuenta podrá entrar al dashboard con el correo y la contraseña.'}
                        </p>
                    </div>

                    <form className="property-form" onSubmit={handleSubmit} noValidate>
                        <div className="field">
                            <label htmlFor="user-name">Nombre</label>
                            <input
                                id="user-name"
                                type="text"
                                value={values.name}
                                onChange={(event) => updateField('name', event.target.value)}
                                placeholder="Ej. Ana Martínez"
                            />
                            {errors.name && <p className="field-error">{errors.name}</p>}
                        </div>

                        <div className="field">
                            <label htmlFor="user-email">Correo electrónico</label>
                            <input
                                id="user-email"
                                type="email"
                                value={values.email}
                                onChange={(event) => updateField('email', event.target.value)}
                                placeholder="ana@inmobiliaria.com"
                            />
                            {errors.email && <p className="field-error">{errors.email}</p>}
                        </div>

                        <div className="field">
                            <label htmlFor="user-password">
                                Contraseña {editing && '(opcional)'}
                            </label>
                            <input
                                id="user-password"
                                type="password"
                                value={values.password}
                                onChange={(event) => updateField('password', event.target.value)}
                                placeholder="Mínimo 8 caracteres"
                                autoComplete="new-password"
                            />
                            {errors.password && <p className="field-error">{errors.password}</p>}
                        </div>

                        <div className="field">
                            <label htmlFor="user-password-confirmation">
                                Confirmar contraseña
                            </label>
                            <input
                                id="user-password-confirmation"
                                type="password"
                                value={values.password_confirmation}
                                onChange={(event) =>
                                    updateField('password_confirmation', event.target.value)
                                }
                                placeholder="Repite la contraseña"
                                autoComplete="new-password"
                            />
                        </div>

                        <div className="field field--full">
                            <label>Roles</label>
                            <div className="permission-grid">
                                {roles.map((role) => (
                                    <label className="permission-option" key={role.id}>
                                        <input
                                            type="checkbox"
                                            checked={values.roles.includes(role.id)}
                                            onChange={() => toggleRole(role.id)}
                                            disabled={
                                                rolesLocked ||
                                                (role.slug === 'admin' && !canAssignAdmin)
                                            }
                                        />
                                        <span>{role.name}</span>
                                    </label>
                                ))}
                            </div>
                            {rolesLocked && (
                                <p className="form-hint">
                                    No puedes cambiar tus propios roles. Pídeselo a un
                                    administrador.
                                </p>
                            )}
                            {errors.roles && <p className="field-error">{errors.roles}</p>}
                        </div>

                        <div className="form-actions field--full">
                            <button type="submit" className="btn btn--primary" disabled={saving}>
                                {saving
                                    ? 'Guardando...'
                                    : editing
                                      ? 'Guardar cambios'
                                      : 'Crear usuario'}
                            </button>
                            <button type="button" className="btn btn--ghost" onClick={closeForm}>
                                Cancelar
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {loading && <LoadingState text="Cargando usuarios..." />}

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

            {!loading && !error && users.length === 0 && (
                <EmptyState
                    icon="users"
                    title="Todavía no hay usuarios"
                    text="Crea la primera cuenta para que tu equipo acceda al dashboard."
                />
            )}

            {!loading && !error && users.length > 0 && (
                <div className="card table-wrap">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th scope="col">Usuario</th>
                                <th scope="col">Roles</th>
                                <th scope="col">Creado</th>
                                <th scope="col">
                                    <span className="sr-only">Acciones</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user) => {
                                const isSelf = currentUser?.id === user.id;

                                return (
                                    <tr key={user.id}>
                                        <td>
                                            <div className="table-contact">
                                                <strong>
                                                    {user.name}
                                                    {isSelf && (
                                                        <span className="self-tag"> (tú)</span>
                                                    )}
                                                </strong>
                                                <a href={`mailto:${user.email}`}>{user.email}</a>
                                            </div>
                                        </td>
                                        <td>
                                            {user.roles.length === 0 ? (
                                                <span className="muted-text">Sin rol</span>
                                            ) : (
                                                <div className="role-badges">
                                                    {user.roles.map((role) => (
                                                        <span
                                                            className={`role-badge role-badge--${role.slug}`}
                                                            key={role.id}
                                                        >
                                                            {role.name}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </td>
                                        <td>{formatDate(user.created_at)}</td>
                                        <td>
                                            <div className="table-actions">
                                                {canUpdate && (
                                                    <button
                                                        type="button"
                                                        className="btn btn--ghost btn--sm"
                                                        onClick={() => openEdit(user)}
                                                    >
                                                        <Icon name="edit" size={16} />
                                                        Editar
                                                    </button>
                                                )}
                                                {canDelete && (
                                                    <button
                                                        type="button"
                                                        className="btn btn--danger btn--sm"
                                                        onClick={() => void handleDelete(user)}
                                                        disabled={
                                                            isSelf || deletingId === user.id
                                                        }
                                                        title={
                                                            isSelf
                                                                ? 'No puedes eliminar tu propia cuenta.'
                                                                : undefined
                                                        }
                                                    >
                                                        <Icon name="trash" size={16} />
                                                        {deletingId === user.id
                                                            ? 'Eliminando...'
                                                            : 'Eliminar'}
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </>
    );
}
