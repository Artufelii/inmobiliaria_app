import { useEffect, useState } from 'react';
import { TESTIMONIAL_SERVICES } from '../constants';
import { api } from '../lib/api';
import { formatDate } from '../lib/format';
import type { Testimonial } from '../types';
import { EmptyState } from './EmptyState';
import { LoadingState } from './LoadingState';
import { TestimonialForm } from './TestimonialForm';

const serviceLabels = new Map(
    TESTIMONIAL_SERVICES.map((service) => [service.value, service.label])
);

function Stars({ rating }: { rating: number }) {
    return (
        <div className="testimonial-card__stars" aria-label={`${rating} de 5 estrellas`}>
            {Array.from({ length: 5 }, (_, index) => (
                <span
                    key={index}
                    aria-hidden="true"
                    className={index < rating ? 'is-filled' : ''}
                >
                    ★
                </span>
            ))}
        </div>
    );
}

export function TestimonialsSection() {
    const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [reload, setReload] = useState(0);

    useEffect(() => {
        let active = true;

        setLoading(true);
        setError('');

        api
            .get<Testimonial[]>('/testimonials')
            .then(({ data }) => {
                if (active) {
                    setTestimonials(data);
                }
            })
            .catch(() => {
                if (active) {
                    setError('No pudimos cargar los testimonios. Inténtalo de nuevo.');
                }
            })
            .finally(() => {
                if (active) {
                    setLoading(false);
                }
            });

        return () => {
            active = false;
        };
    }, [reload]);

    return (
        <section id="testimonios" className="section">
            <div className="container">
                <div className="section-head">
                    <p className="eyebrow">Testimonios</p>
                    <h2>Historias de clientes que ya dieron el siguiente paso</h2>
                    <p>
                        Personas que compraron, rentaron o vendieron su propiedad con nosotros
                        comparten cómo fue su experiencia.
                    </p>
                </div>

                {loading && <LoadingState text="Cargando testimonios..." />}

                {!loading && error && (
                    <div className="alert alert--error">
                        <span>{error}</span>
                        <button
                            type="button"
                            className="btn btn--ghost btn--sm"
                            onClick={() => setReload((value) => value + 1)}
                        >
                            Reintentar
                        </button>
                    </div>
                )}

                {!loading && !error && testimonials.length === 0 && (
                    <EmptyState
                        icon="users"
                        title="Todavía no hay testimonios publicados"
                        text="Sé la primera persona en compartir su experiencia con nosotros."
                    />
                )}

                {!loading && !error && testimonials.length > 0 && (
                    <div className="testimonial-grid">
                        {testimonials.map((testimonial) => (
                            <article key={testimonial.id} className="testimonial-card">
                                <Stars rating={testimonial.rating} />

                                <blockquote className="testimonial-card__quote">
                                    “{testimonial.comment}”
                                </blockquote>

                                <footer className="testimonial-card__meta">
                                    <strong>{testimonial.name}</strong>
                                    <span>
                                        {serviceLabels.get(testimonial.service) ??
                                            testimonial.service}
                                    </span>
                                    {testimonial.published_at && (
                                        <time dateTime={testimonial.published_at}>
                                            {formatDate(testimonial.published_at)}
                                        </time>
                                    )}
                                </footer>
                            </article>
                        ))}
                    </div>
                )}

                <TestimonialForm />
            </div>
        </section>
    );
}
