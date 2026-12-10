import { useState } from 'react';
import { Link } from 'react-router-dom';
import FormField from './FormField.jsx';
import Alert from './Alert.jsx';
import { getErrorMessage, getFieldErrors } from '../services/api.js';
import {
  STATUSES, toDateInput, toDateTimeLocalInput, fromDateTimeLocalInput, todayInput,
} from '../utils/jobHelpers.js';

const NOTES_MAX = 2000;

// Turns a job from the API into form values (strings for the inputs).
const toFormValues = (job) => ({
  company: job?.company ?? '',
  role: job?.role ?? '',
  status: job?.status ?? 'applied',
  appliedDate: job ? toDateInput(job.appliedDate) : todayInput(),
  interviewDate: toDateTimeLocalInput(job?.interviewDate),
  notes: job?.notes ?? '',
});

// Shared by Add Job and Edit Job. `onSubmit(data)` should return a promise.
export default function JobForm({ job, onSubmit, submitText = 'Save' }) {
  const [form, setForm] = useState(() => toFormValues(job));
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setFieldErrors({ ...fieldErrors, [e.target.name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Quick checks in the browser; the server validates everything again.
    const errors = {};
    if (!form.company.trim()) errors.company = 'Company is required';
    if (!form.role.trim()) errors.role = 'Role is required';
    if (Object.keys(errors).length) {
      setFieldErrors(errors);
      return;
    }

    setBusy(true);
    try {
      await onSubmit({
        company: form.company.trim(),
        role: form.role.trim(),
        status: form.status,
        ...(form.appliedDate ? { appliedDate: form.appliedDate } : {}),
        interviewDate: fromDateTimeLocalInput(form.interviewDate), // null clears it
        notes: form.notes.trim(),
      });
      // On success the parent page navigates away, so no need to reset busy.
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setError(getErrorMessage(err));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Alert>{error}</Alert>

      <div className="row g-md-3">
        <FormField
          className="col-md-6" label="Company *" name="company" required maxLength={100} autoFocus
          value={form.company} onChange={handleChange} error={fieldErrors.company} placeholder="e.g. Google"
        />
        <FormField
          className="col-md-6" label="Role *" name="role" required maxLength={100}
          value={form.role} onChange={handleChange} error={fieldErrors.role} placeholder="e.g. Frontend Engineer"
        />
      </div>

      <div className="row g-md-3">
        <FormField
          className="col-md-4" as="select" label="Status" name="status"
          value={form.status} onChange={handleChange} error={fieldErrors.status}
        >
          {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </FormField>
        <FormField
          className="col-md-4" label="Applied date" name="appliedDate" type="date"
          value={form.appliedDate} onChange={handleChange} error={fieldErrors.appliedDate}
        />
        <FormField
          className="col-md-4" label="Interview date & time" name="interviewDate" type="datetime-local"
          value={form.interviewDate} onChange={handleChange} error={fieldErrors.interviewDate}
          hint="Optional. You'll get a reminder email the day before."
        />
      </div>

      <FormField
        as="textarea" label="Notes" name="notes" rows={5} maxLength={NOTES_MAX}
        value={form.notes} onChange={handleChange} error={fieldErrors.notes}
        placeholder="Contacts, salary range, links, interview prep…"
        hint={`${form.notes.length}/${NOTES_MAX} characters`}
      />

      <div className="d-flex flex-column flex-sm-row gap-2 justify-content-end">
        <Link to="/jobs" className="btn btn-outline-secondary">Cancel</Link>
        <button type="submit" className="btn btn-primary px-4" disabled={busy}>
          {busy && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
          {submitText}
        </button>
      </div>
    </form>
  );
}
