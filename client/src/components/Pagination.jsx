// Previous / page numbers / Next. Shows at most 5 page numbers around the current one.
export default function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;

  const start = Math.max(1, Math.min(page - 2, pages - 4));
  const end = Math.min(pages, start + 4);
  const numbers = Array.from({ length: end - start + 1 }, (_, i) => start + i);

  const item = (target, label, { disabled = false, active = false, aria } = {}) => (
    <li key={`${label}-${target}`} className={`page-item ${disabled ? 'disabled' : ''} ${active ? 'active' : ''}`}>
      <button
        type="button"
        className="page-link"
        onClick={() => onChange(target)}
        disabled={disabled}
        aria-label={aria}
        aria-current={active ? 'page' : undefined}
      >
        {label}
      </button>
    </li>
  );

  return (
    <nav aria-label="Job list pages">
      <ul className="pagination justify-content-center flex-wrap mb-0">
        {item(page - 1, '‹', { disabled: page === 1, aria: 'Previous page' })}
        {numbers.map((n) => item(n, n, { active: n === page }))}
        {item(page + 1, '›', { disabled: page === pages, aria: 'Next page' })}
      </ul>
    </nav>
  );
}
