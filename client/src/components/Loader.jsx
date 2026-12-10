export default function Loader({ text = 'Loading…', small = false }) {
  return (
    <div className={`d-flex flex-column align-items-center justify-content-center text-muted ${small ? 'py-3' : 'py-5'}`}>
      <div className={`spinner-border text-primary ${small ? 'spinner-border-sm' : ''}`} role="status" aria-hidden="true" />
      <span className="mt-2 small">{text}</span>
    </div>
  );
}
