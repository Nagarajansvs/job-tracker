import { useState } from 'react';
import { resendVerification } from '../services/authService.js';
import { getErrorMessage } from '../services/api.js';

// "Resend verification email" button with its own loading/result message.
export default function ResendVerificationButton({ email, className = '' }) {
  const [state, setState] = useState({ busy: false, message: '', error: '' });

  const handleClick = async () => {
    setState({ busy: true, message: '', error: '' });
    try {
      const data = await resendVerification(email);
      setState({ busy: false, message: data.message, error: '' });
    } catch (err) {
      setState({ busy: false, message: '', error: getErrorMessage(err) });
    }
  };

  return (
    <div className={className}>
      <button type="button" className="btn btn-sm btn-outline-primary" onClick={handleClick} disabled={state.busy || !email}>
        {state.busy && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
        Resend verification email
      </button>
      {state.message && <div className="small text-success mt-2">{state.message}</div>}
      {state.error && <div className="small text-danger mt-2">{state.error}</div>}
    </div>
  );
}
