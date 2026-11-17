import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { Icon } from '../components/Icon';
import { LoadingState } from '../components/LoadingState';
import { OPERATION_LABELS } from '../constants';
import { api } from '../lib/api';
import { formatPrice } from '../lib/format';
import type { Property } from '../types';

export function PropertyDetailPage() {
    const { id } = useParams<{ id: string }>();
    const [property, setProperty] = useState<Property | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [imageFailed, setImageFailed] = useState(false);

    useEffect(() => {
        let active = true;

        setLoading(true);
        setError('');
        setProperty(null);
        setImageFailed(false);

        api
            .get<Property>(`/properties/${id}`)
            .then(({ data }) => {
                if (active) {
                    setProperty(data);
                    document.title = `${data.title} | Roots Inmobiliaria`;
                }
            })
            .catch(() => {
                if (active) {
                    setError('No encontramos esta propiedad.');
                }
            })
            .finally(() => {
                if (active) {
                    setLoading(false);
                }
            });

        return () => {
            active = false;
            document.title = 'Roots Inmobiliaria | Casas y departamentos en venta y renta';
        };
    }, [id]);

    if (loading) {
        return (
            <div className="container section">
                <LoadingState text="Cargando propiedad..." />
            </div>
        );
    }

    if (error || !property) {
        return (
            <div className="container section">
                <EmptyState
                    icon="building"
                    title="Propiedad no encontrada"
                    text="Puede que ya no esté disponible o que el enlace sea incorrecto."
                >
                    <Link to="/#propiedades" className="btn btn--primary">
                        Ver otras propiedades
                    </Link>
                </EmptyState>
            </div>
        );
    }

    const showImage = property.image_url && !imageFailed;

    return (
        <section className="section">
            <div className="container">
                <Link to="/#propiedades" className="back-link">
                    <Icon name="arrow-right" size={17} className="icon-flip" />
                    Volver a propiedades
                </Link>

                <div className="detail-grid">
                    <div className="detail-media">
                        {showImage ? (
                            <img
                                src={property.image_url ?? ''}
                                alt={property.title}
                                onError={() => setImageFailed(true)}
                            />
                        ) : (
                            <div className="property-card__placeholder">
                                <Icon name="home" size={54} />
                            </div>
                        )}
                    </div>

                    <aside className="detail-summary">
                        <span className={`badge badge--${property.operation}`}>
                            {OPERATION_LABELS[property.operation]}
                        </span>
                        <p className="detail-summary__type">{property.property_type}</p>
                        <h1>{property.title}</h1>

                        <p className="detail-summary__location">
                            <Icon name="pin" size={17} />
                            {property.location}
                        </p>

                        <p className="detail-summary__price">
                            {formatPrice(property.price)}
                            {property.operation === 'renta' && <span> / mes</span>}
                        </p>

                        <div className="detail-specs">
                            {property.bedrooms !== null && (
                                <div>
                                    <Icon name="bed" size={20} />
                                    <strong>{property.bedrooms}</strong>
                                    <span>Recámaras</span>
                                </div>
                            )}
                            {property.bathrooms !== null && (
                                <div>
                                    <Icon name="bath" size={20} />
                                    <strong>{property.bathrooms}</strong>
                                    <span>Baños</span>
                                </div>
                            )}
                            {property.area !== null && (
                                <div>
                                    <Icon name="area" size={20} />
                                    <strong>{property.area} m²</strong>
                                    <span>Superficie</span>
                                </div>
                            )}
                        </div>

                        <Link to="/#contacto" className="btn btn--primary btn--full">
                            Me interesa esta propiedad
                        </Link>
                        <p className="detail-summary__note">
                            Un asesor te contactará para darte más información.
                        </p>
                    </aside>
                </div>

                <div className="detail-description">
                    <h2>Descripción</h2>
                    <p>{property.description}</p>
                </div>
            </div>
        </section>
    );
}
