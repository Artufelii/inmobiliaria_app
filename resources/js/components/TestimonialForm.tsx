import { useState, type FormEvent } from 'react';
import { TESTIMONIAL_SERVICES } from '../constants';
import { api, getApiError, getFieldErrors } from '../lib/api';
import type { TestimonialService } from '../types';
import { Icon } from './Icon';

interface FormValues {
    name: string;
    email: string;
    phone: string;
    service: '' | TestimonialService;
    rating: number;
    comment: string;
    accepted: boolean;
    website: string;
}

const emptyForm: FormValues = {
    name: '',
    email: '',
    phone: '',
    service: '',
    rating: 5,
    comment: '',
    accepted: false,
    website: '',
};

export function TestimonialForm() {
    const [values, setValues] = useState<FormValues>(emptyForm);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [message, setMessage] = useState('');
    const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

    function updateField<K extends keyof FormValues>(field: K, value: FormValues[K]) {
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
            await api.post('/testimonials', values);
            setValues(emptyForm);
            setStatus('success');
            setMessage('¡Gracias! Revisaremos tu testimonio y lo publicaremos pronto.');
        } catch (error) {
            const fieldErrors = getFieldErrors(error);
            setErrors(fieldErrors);
            setStatus('error');
            setMessage(Object.keys(fieldErrors).length > 0 ? '' : getApiError(error));
        }
    }

    return (
        <form className="testimonial-form" onSubmit={handleSubmit} noValidate>
            <div className="testimonial-form__heading">
                <p className="eyebrow">Comparte tu experiencia</p>
                <h2>¿Cómo fue tu proceso con nosotros?</h2>
                <p>
                    Tu opinión ayuda a otras personas a decidir con confianza. Revisaremos tu
                    testimonio antes de publicarlo.
                </p>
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
                <label htmlFor="testimonial-name">Nombre completo</label>
                <input
                    id="testimonial-name"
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
                    <label htmlFor="testimonial-email">Correo electrónico</label>
                    <input
                        id="testimonial-email"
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
                    <label htmlFor="testimonial-phone">Teléfono (opcional)</label>
                    <input
                        id="testimonial-phone"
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
                <label htmlFor="testimonial-service">Servicio que recibiste</label>
                <select
                    id="testimonial-service"
                    name="service"
                    value={values.service}
                    onChange={(event) =>
                        updateField('service', event.target.value as FormValues['service'])
                    }
                    aria-invalid={Boolean(errors.service)}
                >
                    <option value="">Selecciona una opción</option>
                    {TESTIMONIAL_SERVICES.map((service) => (
                        <option key={service.value} value={service.value}>
                            {service.label}
                        </option>
                    ))}
                </select>
                {errors.service && <p className="field-error">{errors.service}</p>}
            </div>

            <fieldset className="rating-field">
                <legend>Calificación</legend>
                <div className="rating-options" role="radiogroup" aria-label="Calificación">
                    {[1, 2, 3, 4, 5].map((value) => (
                        <label
                            key={value}
                            className={`rating-option${values.rating >= value ? ' is-active' : ''}`}
                        >
                            <input
                                type="radio"
                                name="rating"
                                value={value}
                                checked={values.rating === value}
                                onChange={() => updateField('rating', value)}
                                aria-label={`${value} ${value === 1 ? 'estrella' : 'estrellas'}`}
                            />
                            <span aria-hidden="true">★</span>
                        </label>
                    ))}
                </div>
                {errors.rating && <p className="field-error">{errors.rating}</p>}
            </fieldset>

            <div className="field">
                <label htmlFor="testimonial-comment">Tu comentario</label>
                <textarea
                    id="testimonial-comment"
                    name="comment"
                    rows={5}
                    minLength={20}
                    maxLength={1000}
                    value={values.comment}
                    onChange={(event) => updateField('comment', event.target.value)}
                    aria-invalid={Boolean(errors.comment)}
                    placeholder="Cuéntanos cómo te acompañamos y qué fue lo más valioso para ti."
                />
                <p className="form-hint">Mínimo 20 caracteres. No incluyas datos sensibles.</p>
                {errors.comment && <p className="field-error">{errors.comment}</p>}
            </div>

            <div className="honeypot" aria-hidden="true">
                <label htmlFor="testimonial-website">Sitio web</label>
                <input
                    id="testimonial-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={values.website}
                    onChange={(event) => updateField('website', event.target.value)}
                />
            </div>

            <label className="consent-field">
                <input
                    type="checkbox"
                    checked={values.accepted}
                    onChange={(event) => updateField('accepted', event.target.checked)}
                />
                <span>Acepto que mi testimonio se publique en el sitio web.</span>
            </label>
            {errors.accepted && <p className="field-error">{errors.accepted}</p>}

            <button
                type="submit"
                className="btn btn--primary btn--full"
                disabled={status === 'sending'}
            >
                {status === 'sending' ? 'Enviando...' : 'Enviar testimonio'}
            </button>

            <p className="form-note">Tu correo y teléfono no se publican.</p>
        </form>
    );
}
