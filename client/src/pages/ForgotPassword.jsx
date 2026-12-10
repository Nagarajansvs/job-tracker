import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import FormField from '../components/FormField.jsx';
import Alert from '../components/Alert.jsx';
import { forgotPassword } from '../services/authService.js';
import { getErrorMessage, getFieldErrors } from '../services/api.js';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldError('');
    setBusy(true);
    try {
      const data = await forgotPassword(email);
      setSuccess(data.message);
    } catch (err) {
      setFieldError(getFieldErrors(err).email || '');
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter your email and we'll send you a link to reset it."
      footer={<Link to="/login">Back to log in</Link>}
    >
      {success ? (
        <>
          <Alert type="success">{success}</Alert>
          <p className="text-muted small mb-0">The link is valid for 30 minutes. Check your spam folder if you don&apos;t see it.</p>
        </>
      ) : (
        <>
          <Alert>{error}</Alert>
          <form onSubmit={handleSubmit} noValidate>
            <FormField
              label="Email" name="email" type="email" autoComplete="email" required autoFocus
              value={email} onChange={(e) => { setEmail(e.target.value); setFieldError(''); }} error={fieldError}
            />
            <button type="submit" className="btn btn-primary w-100" disabled={busy}>
              {busy && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
              Send reset link
            </button>
          </form>
        </>
      )}
    </AuthLayout>
  );
}
