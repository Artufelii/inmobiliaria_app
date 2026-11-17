import { useState, type FormEvent } from 'react';
import { SERVICES } from '../constants';
import { api, getApiError, getFieldErrors } from '../lib/api';
import { Icon } from './Icon';

interface FormValues {
    name: string;
    email: string;
    phone: string;
    subject: string;
}

const emptyForm: FormValues = {
    name: '',
    email: '',
    phone: '',
    subject: '',
};

export function ContactForm() {
    const [values, setValues] = useState<FormValues>(emptyForm);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [message, setMessage] = useState('');
    const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

    function updateField(field: keyof FormValues, value: string) {
        setValues((current) => ({ ...current, [field]: value }));
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (status === 'sending') {
            return;
        }

        setStatus('sending');
        setErrors({});
        setMessage('');

        try {
            await api.post('/leads', values);
            setValues(emptyForm);
            setStatus('success');
            setMessage('¡Gracias! Recibimos tu solicitud y te contactaremos pronto.');
        } catch (error) {
            const fieldErrors = getFieldErrors(error);
            setErrors(fieldErrors);
            setStatus('error');
            setMessage(Object.keys(fieldErrors).length > 0 ? '' : getApiError(error));
        }
    }

    return (
        <form className="contact-form" onSubmit={handleSubmit} noValidate>
            <div className="contact-form__heading">
                <p className="eyebrow">Escríbenos</p>
                <h2>Cuéntanos qué necesitas</h2>
                <p>Déjanos tus datos y un asesor se pondrá en contacto contigo.</p>
            </div>

            {status === 'success' && (
                <div className="alert alert--success" role="status">
                    <Icon name="check" size={18} />
                    <span>{message}</span>
                </div>
            )}

            {status === 'error' && message && (
                <div className="alert alert--error" role="alert">
                    <span>{message}</span>
                </div>
            )}

            <div className="field">
                <label htmlFor="contact-name">Nombre completo</label>
                <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={values.name}
                    onChange={(event) => updateField('name', event.target.value)}
                    aria-invalid={Boolean(errors.name)}
                    placeholder="Ej. Ana Martínez"
                />
                {errors.name && <p className="field-error">{errors.name}</p>}
            </div>

            <div className="form-grid">
                <div className="field">
                    <label htmlFor="contact-email">Correo electrónico</label>
                    <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={values.email}
                        onChange={(event) => updateField('email', event.target.value)}
                        aria-invalid={Boolean(errors.email)}
                        placeholder="ana@correo.com"
                    />
                    {errors.email && <p className="field-error">{errors.email}</p>}
                </div>

                <div className="field">
                    <label htmlFor="contact-phone">Número de contacto</label>
                    <input
                        id="contact-phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        value={values.phone}
                        onChange={(event) => updateField('phone', event.target.value)}
                        aria-invalid={Boolean(errors.phone)}
                        placeholder="33 1234 5678"
                    />
                    {errors.phone && <p className="field-error">{errors.phone}</p>}
                </div>
            </div>

            <div className="field">
                <label htmlFor="contact-subject">Asunto</label>
                <select
                    id="contact-subject"
                    name="subject"
                    value={values.subject}
                    onChange={(event) => updateField('subject', event.target.value)}
                    aria-invalid={Boolean(errors.subject)}
                >
                    <option value="">Selecciona un servicio</option>
                    {SERVICES.map((service) => (
                        <option key={service.title} value={service.title}>
                            {service.title}
                        </option>
                    ))}
                </select>
                {errors.subject && <p className="field-error">{errors.subject}</p>}
            </div>

            <button type="submit" className="btn btn--primary btn--full" disabled={status === 'sending'}>
                {status === 'sending' ? 'Enviando...' : 'Enviar solicitud'}
            </button>

            <p className="form-note">Te responderemos a la brevedad posible.</p>
        </form>
    );
}
