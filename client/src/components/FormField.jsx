// A labelled Bootstrap input that shows its error message underneath.
// Any extra props (type, value, onChange, required…) go to the <input>.
export default function FormField({ label, name, error, hint, as = 'input', className = '', ...inputProps }) {
  const Input = as; // 'input' | 'textarea' | 'select'
  const id = `field-${name}`;
  const controlClass = as === 'select' ? 'form-select' : 'form-control';

  return (
    <div className={`mb-3 ${className}`}>
      <label htmlFor={id} className="form-label">{label}</label>
      <Input
        id={id}
        name={name}
        className={`${controlClass} ${error ? 'is-invalid' : ''}`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...inputProps}
      />
      {error && <div id={`${id}-error`} className="invalid-feedback">{error}</div>}
      {!error && hint && <div className="form-text">{hint}</div>}
    </div>
  );
}
