import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import FormField from '../components/FormField.jsx';
import Alert from '../components/Alert.jsx';
import ResendVerificationButton from '../components/ResendVerificationButton.jsx';
import { registerUser } from '../services/authService.js';
import { getErrorMessage, getFieldErrors } from '../services/api.js';

const PASSWORD_HINT = 'At least 8 characters, with a letter and a number.';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null); // server response after success

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setFieldErrors({ ...fieldErrors, [e.target.name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Quick check in the browser; the server validates everything again.
    if (form.password !== form.confirmPassword) {
      setFieldErrors({ confirmPassword: 'Passwords do not match' });
      return;
    }

    setBusy(true);
    try {
      // confirmPassword is only for the browser check; don't send it.
      setResult(await registerUser({ name: form.name, email: form.email, password: form.password }));
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  // After a successful sign-up, show "check your inbox" instead of the form.
  if (result) {
    return (
      <AuthLayout title="Check your inbox" footer={<Link to="/login">Back to log in</Link>}>
        <Alert type={result.emailSent ? 'success' : 'warning'}>{result.message}</Alert>
        {result.emailSent ? (
          <p className="text-muted">
            We sent a verification link to <strong>{form.email}</strong>. Click it to activate your
            account, then log in. Don&apos;t forget to check your spam folder.
          </p>
        ) : (
          <p className="text-muted">
            Your account for <strong>{form.email}</strong> is ready, but it needs to be verified
            before you can log in. Try sending the verification email again below.
          </p>
        )}
        <ResendVerificationButton email={form.email} />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start tracking your job applications."
      footer={<>Already have an account? <Link to="/login">Log in</Link></>}
    >
      <Alert>{error}</Alert>

      <form onSubmit={handleSubmit} noValidate>
        <FormField
          label="Name" name="name" autoComplete="name" required autoFocus maxLength={50}
          value={form.name} onChange={handleChange} error={fieldErrors.name}
        />
        <FormField
          label="Email" name="email" type="email" autoComplete="email" required
          value={form.email} onChange={handleChange} error={fieldErrors.email}
        />
        <FormField
          label="Password" name="password" type="password" autoComplete="new-password" required
          value={form.password} onChange={handleChange} error={fieldErrors.password} hint={PASSWORD_HINT}
        />
        <FormField
          label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password" required
          value={form.confirmPassword} onChange={handleChange} error={fieldErrors.confirmPassword}
        />
        <button type="submit" className="btn btn-primary w-100" disabled={busy}>
          {busy && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
          Sign up
        </button>
      </form>
    </AuthLayout>
  );
}
