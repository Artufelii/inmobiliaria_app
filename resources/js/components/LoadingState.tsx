export function LoadingState({ text = 'Cargando...' }: { text?: string }) {
    return (
        <div className="loading-state" role="status">
            <span className="spinner" aria-hidden="true" />
            <p>{text}</p>
        </div>
    );
}
