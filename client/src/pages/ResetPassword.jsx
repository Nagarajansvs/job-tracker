import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import FormField from '../components/FormField.jsx';
import Alert from '../components/Alert.jsx';
import useAuth from '../hooks/useAuth.js';
import { resetPassword } from '../services/authService.js';
import { getErrorMessage, getFieldErrors } from '../services/api.js';

// Opened from the link in the reset email: /reset-password/:token
export default function ResetPassword() {
  const { token } = useParams();
  const { logout } = useAuth();
  const [form, setForm] = useState({ password: '', confirmPassword: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setFieldErrors({ ...fieldErrors, [e.target.name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setFieldErrors({ confirmPassword: 'Passwords do not match' });
      return;
    }
    setBusy(true);
    try {
      const data = await resetPassword(token, form.password);
      logout(); // old sessions are no longer valid after a reset
      setSuccess(data.message);
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (success) {
    return (
      <AuthLayout title="Password updated">
        <Alert type="success">{success}</Alert>
        <Link to="/login" className="btn btn-primary w-100">Go to log in</Link>
      </AuthLayout>
    );
  }

  const linkProblem = /invalid|expired/i.test(error);

  return (
    <AuthLayout title="Choose a new password" footer={<Link to="/login">Back to log in</Link>}>
      <Alert>
        {error && (
          <>
            {error}
            {linkProblem && <div className="mt-1"><Link to="/forgot-password">Request a new reset link</Link></div>}
          </>
        )}
      </Alert>
      <form onSubmit={handleSubmit} noValidate>
        <FormField
          label="New password" name="password" type="password" autoComplete="new-password" required autoFocus
          value={form.password} onChange={handleChange} error={fieldErrors.password}
          hint="At least 8 characters, with a letter and a number."
        />
        <FormField
          label="Confirm new password" name="confirmPassword" type="password" autoComplete="new-password" required
          value={form.confirmPassword} onChange={handleChange} error={fieldErrors.confirmPassword}
        />
        <button type="submit" className="btn btn-primary w-100" disabled={busy}>
          {busy && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
          Update password
        </button>
      </form>
    </AuthLayout>
  );
}
