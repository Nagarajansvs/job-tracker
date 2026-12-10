import { STATUS_MAP } from '../utils/jobHelpers.js';

export default function StatusBadge({ status }) {
  const s = STATUS_MAP[status] ?? { label: status, color: 'secondary' };
  return <span className={`badge rounded-pill status-badge text-bg-${s.color}`}>{s.label}</span>;
}
