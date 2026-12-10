// Bootstrap alert box. Renders nothing when there is no message.
// type: 'danger' | 'success' | 'warning' | 'info'
export default function Alert({ type = 'danger', children, onClose }) {
  if (!children) return null;
  return (
    <div className={`alert alert-${type} ${onClose ? 'alert-dismissible' : ''}`} role="alert">
      {children}
      {onClose && <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />}
    </div>
  );
}
