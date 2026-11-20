import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ContactForm } from '../components/ContactForm';
import { EmptyState } from '../components/EmptyState';
import { Icon } from '../components/Icon';
import { LoadingState } from '../components/LoadingState';
import { PropertyCard } from '../components/PropertyCard';
import { TestimonialsSection } from '../components/TestimonialsSection';
import { CONTACT_EMAIL, CONTACT_PHONE, SERVICES } from '../constants';
import { api } from '../lib/api';
import type { Operation, Property } from '../types';

type Filter = 'todas' | Operation;

const filters: { value: Filter; label: string }[] = [
    { value: 'todas', label: 'Todas' },
    { value: 'venta', label: 'En venta' },
    { value: 'renta', label: 'En renta' },
];

export function HomePage() {
    const [filter, setFilter] = useState<Filter>('todas');
    const [properties, setProperties] = useState<Property[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [reload, setReload] = useState(0);
    const visitTracked = useRef(false);
    const { hash } = useLocation();

    useEffect(() => {
        if (visitTracked.current) {
            return;
        }

        visitTracked.current = true;
        api.post('/visits', { path: '/' }).catch(() => {
            // Las visitas no deben interrumpir la experiencia del usuario.
        });
    }, []);

    useEffect(() => {
        if (!hash) {
            return;
        }

        const element = document.getElementById(hash.slice(1));

        if (!element) {
            return;
        }

        const timeout = window.setTimeout(() => {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);

        return () => window.clearTimeout(timeout);
    }, [hash]);

    useEffect(() => {
        let active = true;

        setLoading(true);
        setError('');

        api
            .get<Property[]>('/properties', {
                params: filter === 'todas' ? {} : { operation: filter },
            })
            .then(({ data }) => {
                if (active) {
                    setProperties(data);
                }
            })
            .catch(() => {
                if (active) {
                    setError('No pudimos cargar las propiedades. Inténtalo de nuevo.');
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
    }, [filter, reload]);

    const phoneHref = `tel:${CONTACT_PHONE.replace(/\s+/g, '')}`;

    return (
        <>
            <section id="inicio" className="hero">
                <div className="container hero__grid">
                    <div className="hero__content">
                        <p className="eyebrow">Bienes raíces</p>
                        <h1>Encuentra el lugar donde empieza tu próxima historia.</h1>
                        <p className="hero__lead">
                            Casas, departamentos y espacios seleccionados para vivir, invertir o
                            crecer. Te acompañamos de principio a fin.
                        </p>

                        <div className="hero__actions">
                            <a href="#propiedades" className="btn btn--primary">
                                Ver propiedades
                                <Icon name="arrow-right" size={18} />
                            </a>
                            <a href="#contacto" className="btn btn--outline">
                                Hablar con un asesor
                            </a>
                        </div>

                        <div className="hero__note">
                            <span>
                                <Icon name="check" size={16} /> Venta
                            </span>
                            <span>
                                <Icon name="check" size={16} /> Renta
                            </span>
                            <span>
                                <Icon name="check" size={16} /> Asesoría
                            </span>
                        </div>
                    </div>

                    <div className="hero__visual">
                        <img
                            src="/images/hero.svg"
                            alt="Ilustración de una casa moderna con jardín"
                        />
                        <div className="hero__floating">
                            <span className="hero__floating-icon">
                                <Icon name="key" size={20} />
                            </span>
                            <div>
                                <strong>Atención personalizada</strong>
                                <span>Te guiamos en cada paso</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section id="propiedades" className="section">
                <div className="container">
                    <div className="section-head section-head--row">
                        <div>
                            <p className="eyebrow">Portafolio</p>
                            <h2>Propiedades disponibles</h2>
                            <p>
                                Explora nuestra selección actual de inmuebles en venta y renta.
                            </p>
                        </div>

                        <div className="filters" role="group" aria-label="Filtrar propiedades">
                            {filters.map((option) => (
                                <button
                                    key={option.value}
                                    type="button"
                                    className={`filter-button${
                                        filter === option.value ? ' is-active' : ''
                                    }`}
                                    onClick={() => setFilter(option.value)}
                                    aria-pressed={filter === option.value}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {loading && <LoadingState text="Cargando propiedades..." />}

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

                    {!loading && !error && properties.length === 0 && (
                        <EmptyState
                            icon="building"
                            title="No hay propiedades en esta categoría"
                            text="Prueba con otro filtro o vuelve más tarde."
                        />
                    )}

                    {!loading && !error && properties.length > 0 && (
                        <div className="property-grid">
                            {properties.map((property) => (
                                <PropertyCard key={property.id} property={property} />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            <section id="nosotros" className="section section--muted">
                <div className="container about">
                    <div className="about__content">
                        <p className="eyebrow">Quiénes somos</p>
                        <h2>Más que una inmobiliaria, un equipo que te escucha.</h2>
                        <p>
                            Somos un equipo dedicado a conectar personas con el espacio que
                            necesitan. Conocemos cada propiedad de nuestro portafolio y te
                            acompañamos con información clara para que tomes la mejor decisión.
                        </p>
                        <p>
                            Ya sea que estés buscando tu primer hogar, quieras invertir o
                            necesites administrar un inmueble, estamos para ayudarte.
                        </p>

                        <ul className="check-list">
                            <li>
                                <Icon name="check" size={18} />
                                Acompañamiento cercano durante todo el proceso.
                            </li>
                            <li>
                                <Icon name="check" size={18} />
                                Información clara sobre cada propiedad.
                            </li>
                            <li>
                                <Icon name="check" size={18} />
                                Procesos simples, sin complicaciones.
                            </li>
                        </ul>
                    </div>

                    <div className="about__panel">
                        <p className="about__quote">
                            “Cada propiedad cuenta una historia. Nuestro trabajo es ayudarte a
                            encontrar la tuya.”
                        </p>

                        <div className="about__values">
                            <div>
                                <span>
                                    <Icon name="home" size={20} />
                                </span>
                                <div>
                                    <strong>Propiedades seleccionadas</strong>
                                    <p>Inmuebles revisados y listos para mostrarte.</p>
                                </div>
                            </div>
                            <div>
                                <span>
                                    <Icon name="users" size={20} />
                                </span>
                                <div>
                                    <strong>Atención humana</strong>
                                    <p>Una persona real te acompaña en cada etapa.</p>
                                </div>
                            </div>
                            <div>
                                <span>
                                    <Icon name="key" size={20} />
                                </span>
                                <div>
                                    <strong>Decisiones seguras</strong>
                                    <p>Te explicamos todo antes de dar el siguiente paso.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section id="servicios" className="section">
                <div className="container">
                    <div className="section-head">
                        <p className="eyebrow">Servicios</p>
                        <h2>Todo lo que necesitas para tu inmueble</h2>
                        <p>
                            Elige el servicio que mejor se adapte a lo que estás buscando. Nos
                            encargamos del resto.
                        </p>
                    </div>

                    <div className="services-grid">
                        {SERVICES.map((service, index) => (
                            <article key={service.title} className="service-card">
                                <div className="service-card__top">
                                    <span className="service-card__icon">
                                        <Icon name={service.icon} size={24} />
                                    </span>
                                    <span className="service-card__number">
                                        {String(index + 1).padStart(2, '0')}
                                    </span>
                                </div>
                                <h3>{service.title}</h3>
                                <p>{service.description}</p>
                                <a href="#contacto">
                                    Solicitar información
                                    <Icon name="arrow-right" size={16} />
                                </a>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <TestimonialsSection />

            <section id="contacto" className="section contact-section">
                <div className="container contact-grid">
                    <div className="contact-info">
                        <p className="eyebrow">Contacto</p>
                        <h2>Hablemos de tu próximo paso.</h2>
                        <p>
                            Cuéntanos qué servicio necesitas y te pondremos en contacto con la
                            persona indicada. Sin compromiso.
                        </p>

                        <ul className="contact-list">
                            <li>
                                <span className="contact-list__icon">
                                    <Icon name="mail" size={20} />
                                </span>
                                <div>
                                    <span>Correo</span>
                                    <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                                </div>
                            </li>
                            <li>
                                <span className="contact-list__icon">
                                    <Icon name="phone" size={20} />
                                </span>
                                <div>
                                    <span>Teléfono</span>
                                    <a href={phoneHref}>{CONTACT_PHONE}</a>
                                </div>
                            </li>
                        </ul>

                        <p className="contact-info__note">
                            Tu solicitud llegará directamente a nuestro equipo de ventas.
                        </p>
                    </div>

                    <ContactForm />
                </div>
            </section>
        </>
    );
}
