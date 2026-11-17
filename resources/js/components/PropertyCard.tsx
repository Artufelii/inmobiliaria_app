import { useState } from 'react';
import { Link } from 'react-router-dom';
import { OPERATION_LABELS } from '../constants';
import { formatPrice } from '../lib/format';
import type { Property } from '../types';
import { Icon } from './Icon';

export function PropertyCard({ property }: { property: Property }) {
    const [imageFailed, setImageFailed] = useState(false);
    const showImage = property.image_url && !imageFailed;

    return (
        <Link to={`/propiedades/${property.id}`} className="property-card">
            <div className="property-card__media">
                {showImage ? (
                    <img
                        src={property.image_url ?? ''}
                        alt={property.title}
                        loading="lazy"
                        onError={() => setImageFailed(true)}
                    />
                ) : (
                    <div className="property-card__placeholder">
                        <Icon name="home" size={44} />
                    </div>
                )}
                <span className={`badge badge--${property.operation}`}>
                    {OPERATION_LABELS[property.operation]}
                </span>
            </div>

            <div className="property-card__body">
                <p className="property-card__type">{property.property_type}</p>
                <h3>{property.title}</h3>

                <p className="property-card__location">
                    <Icon name="pin" size={16} />
                    {property.location}
                </p>

                <div className="property-card__specs">
                    {property.bedrooms !== null && (
                        <span>
                            <Icon name="bed" size={16} />
                            {property.bedrooms} rec.
                        </span>
                    )}
                    {property.bathrooms !== null && (
                        <span>
                            <Icon name="bath" size={16} />
                            {property.bathrooms} baños
                        </span>
                    )}
                    {property.area !== null && (
                        <span>
                            <Icon name="area" size={16} />
                            {property.area} m²
                        </span>
                    )}
                </div>

                <p className="property-card__price">
                    {formatPrice(property.price)}
                    {property.operation === 'renta' && <span> / mes</span>}
                </p>
            </div>
        </Link>
    );
}
