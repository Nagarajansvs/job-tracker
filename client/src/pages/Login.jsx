import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import FormField from '../components/FormField.jsx';
import Alert from '../components/Alert.jsx';
import ResendVerificationButton from '../components/ResendVerificationButton.jsx';
import useAuth from '../hooks/useAuth.js';
import { getErrorMessage, getFieldErrors } from '../services/api.js';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // Where the user was trying to go before being sent to /login
  const from = location.state?.from;
  const redirectTo = from ? `${from.pathname}${from.search ?? ''}` : '/dashboard';

  const [form, setForm] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [notVerified, setNotVerified] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setFieldErrors({ ...fieldErrors, [e.target.name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotVerified(false);
    setBusy(true);
    try {
      await login(form.email, form.password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setError(getErrorMessage(err));
      setNotVerified(err.response?.data?.code === 'EMAIL_NOT_VERIFIED');
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to see your job applications."
      footer={<>Don&apos;t have an account? <Link to="/register">Sign up</Link></>}
    >
      <Alert type={notVerified ? 'warning' : 'danger'}>
        {error && (
          <>
            {error}
            {notVerified && <ResendVerificationButton email={form.email} className="mt-2" />}
          </>
        )}
      </Alert>

      <form onSubmit={handleSubmit} noValidate>
        <FormField
          label="Email" name="email" type="email" autoComplete="email" required autoFocus
          value={form.email} onChange={handleChange} error={fieldErrors.email}
        />
        <FormField
          label="Password" name="password" type="password" autoComplete="current-password" required
          value={form.password} onChange={handleChange} error={fieldErrors.password}
        />
        <div className="d-flex justify-content-end mb-3 small">
          <Link to="/forgot-password">Forgot password?</Link>
        </div>
        <button type="submit" className="btn btn-primary w-100" disabled={busy}>
          {busy && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
          Log in
        </button>
      </form>
    </AuthLayout>
  );
}
