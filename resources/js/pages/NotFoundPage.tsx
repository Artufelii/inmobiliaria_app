import { Link } from 'react-router-dom';

export function NotFoundPage() {
    return (
        <section className="section">
            <div className="container not-found">
                <p className="eyebrow">Error 404</p>
                <h1>Página no encontrada</h1>
                <p>La página que buscas no existe o cambió de lugar.</p>
                <Link to="/" className="btn btn--primary">
                    Volver al inicio
                </Link>
            </div>
        </section>
    );
}
