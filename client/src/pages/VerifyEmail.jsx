import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import Alert from '../components/Alert.jsx';
import Loader from '../components/Loader.jsx';
import FormField from '../components/FormField.jsx';
import ResendVerificationButton from '../components/ResendVerificationButton.jsx';
import { verifyEmail } from '../services/authService.js';
import { getErrorMessage } from '../services/api.js';

// Opened from the link in the verification email: /verify-email/:token
export default function VerifyEmail() {
  const { token } = useParams();
  const [status, setStatus] = useState('verifying'); // 'verifying' | 'success' | 'error'
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const started = useRef(false);

  useEffect(() => {
    // In development React runs effects twice. The link only works once,
    // so make sure we only call the API once.
    if (started.current) return;
    started.current = true;

    verifyEmail(token)
      .then((data) => {
        setStatus('success');
        setMessage(data.message);
      })
      .catch((err) => {
        setStatus('error');
        setMessage(getErrorMessage(err));
      });
  }, [token]);

  if (status === 'verifying') {
    return (
      <AuthLayout title="Verifying your email">
        <Loader text="Just a moment…" />
      </AuthLayout>
    );
  }

  if (status === 'success') {
    return (
      <AuthLayout title="Email verified 🎉">
        <Alert type="success">{message}</Alert>
        <Link to="/login" className="btn btn-primary w-100">Go to log in</Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Verification failed" footer={<Link to="/login">Back to log in</Link>}>
      <Alert>{message}</Alert>
      <p className="text-muted small">
        The link may have expired or already been used. If you haven&apos;t verified yet,
        enter your email to get a new link.
      </p>
      <FormField
        label="Email" name="email" type="email" autoComplete="email"
        value={email} onChange={(e) => setEmail(e.target.value)}
      />
      <ResendVerificationButton email={email.trim()} />
    </AuthLayout>
  );
}
