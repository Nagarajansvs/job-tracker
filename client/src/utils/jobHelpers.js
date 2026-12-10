// Shared constants and date helpers for job pages.

// Must match JOB_STATUSES in server/src/models/Job.js
export const STATUSES = [
  { value: 'applied', label: 'Applied', color: 'primary' },
  { value: 'interview', label: 'Interview', color: 'warning' },
  { value: 'offer', label: 'Offer', color: 'success' },
  { value: 'rejected', label: 'Rejected', color: 'danger' },
];

export const STATUS_MAP = Object.fromEntries(STATUSES.map((s) => [s.value, s]));

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'company', label: 'Company A–Z' },
  { value: 'interviewDate', label: 'Interview date' },
];

// "Dec 10, 2026" – for date-only fields (appliedDate), which are stored as
// UTC midnight; showing them in UTC stops them shifting a day in the Americas.
export const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString(undefined, {
        year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
      })
    : '—';

// "Dec 18, 2026, 3:30 PM" (in the user's own timezone)
export const formatDateTime = (iso) =>
  iso
    ? new Date(iso).toLocaleString(undefined, {
        year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
      })
    : '—';

// For <input type="date">: "2026-12-10". Applied dates are stored as UTC midnight.
export const toDateInput = (iso) => (iso ? iso.slice(0, 10) : '');

// For <input type="datetime-local">: "2026-12-18T15:30" in the user's local time.
export const toDateTimeLocalInput = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
};

// From <input type="datetime-local"> (local time) to an ISO string for the API.
export const fromDateTimeLocalInput = (value) => (value ? new Date(value).toISOString() : null);

export const todayInput = () => toDateTimeLocalInput(new Date().toISOString()).slice(0, 10);
