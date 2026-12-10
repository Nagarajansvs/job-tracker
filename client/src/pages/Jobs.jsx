import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import JobList from '../components/JobList.jsx';
import Pagination from '../components/Pagination.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import Loader from '../components/Loader.jsx';
import Alert from '../components/Alert.jsx';
import useDebounce from '../hooks/useDebounce.js';
import { getJobs, deleteJob } from '../services/jobService.js';
import { getErrorMessage } from '../services/api.js';
import { STATUSES, SORT_OPTIONS } from '../utils/jobHelpers.js';

const PAGE_SIZE = 10;
const DEFAULTS = { search: '', status: 'all', sort: 'newest', page: '1' };

export default function Jobs() {
  const location = useLocation();
  const navigate = useNavigate();

  // Filters live in the URL (?status=offer&page=2) so they survive a refresh,
  // can be bookmarked, and the dashboard can link straight to a filter.
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') ?? DEFAULTS.search;
  const status = searchParams.get('status') ?? DEFAULTS.status;
  const sort = searchParams.get('sort') ?? DEFAULTS.sort;
  const page = Number(searchParams.get('page')) || 1;

  const [searchInput, setSearchInput] = useState(search);
  const debouncedSearch = useDebounce(searchInput.trim());

  const [data, setData] = useState(null); // { jobs, total, page, pages }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [flash, setFlash] = useState(location.state?.flash ?? '');
  const [reloadKey, setReloadKey] = useState(0);
  const [jobToDelete, setJobToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Change some filters, drop ones that are back to default (keeps URLs short).
  const updateParams = useCallback((changes) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      Object.entries(changes).forEach(([key, value]) => {
        if (value === undefined || String(value) === DEFAULTS[key]) next.delete(key);
        else next.set(key, value);
      });
      return next;
    }, { replace: true });
  }, [setSearchParams]);

  // Clear the "Job added" message from history so a refresh doesn't show it
  // again. Runs once, on first render only.
  useEffect(() => {
    if (location.state?.flash) navigate(`${location.pathname}${location.search}`, { replace: true, state: null });
  }, []);

  // When the user stops typing, put the search in the URL (and go to page 1).
  // Intentionally only re-runs when the debounced text changes.
  useEffect(() => {
    if (debouncedSearch !== search) updateParams({ search: debouncedSearch, page: 1 });
  }, [debouncedSearch]);

  // If the URL's search changes from outside (e.g. clicking "Jobs" in the
  // navbar clears filters), update the text box to match.
  useEffect(() => {
    setSearchInput((current) => (current.trim() === search ? current : search));
  }, [search]);

  // Load jobs whenever the filters change.
  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError('');
    getJobs({ search: search || undefined, status, sort, page, limit: PAGE_SIZE })
      .then((result) => {
        if (ignore) return;
        // Deleted the last job on the last page? Step back a page.
        if (result.jobs.length === 0 && page > 1 && result.pages > 0) {
          updateParams({ page: result.pages });
          return;
        }
        setData(result);
      })
      .catch((err) => !ignore && setError(getErrorMessage(err)))
      .finally(() => !ignore && setLoading(false));
    return () => { ignore = true; };
  }, [search, status, sort, page, reloadKey, updateParams]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteJob(jobToDelete._id);
      setFlash(`Deleted ${jobToDelete.role} at ${jobToDelete.company}.`);
      setJobToDelete(null);
      setReloadKey((k) => k + 1); // reload the current page
    } catch (err) {
      setError(getErrorMessage(err));
      setJobToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const clearFilters = () => {
    setSearchInput('');
    setSearchParams({}, { replace: true });
  };

  const hasFilters = Boolean(search) || status !== 'all';
  const jobs = data?.jobs ?? [];

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 className="h3 mb-0">Job applications</h1>
          {data && <div className="text-muted small">{data.total} {data.total === 1 ? 'job' : 'jobs'} found</div>}
        </div>
        <Link to="/jobs/new" className="btn btn-primary">+ Add job</Link>
      </div>

      <Alert type="success" onClose={() => setFlash('')}>{flash}</Alert>
      <Alert onClose={() => setError('')}>{error}</Alert>

      {/* Search + filters */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <div className="row g-2 align-items-end">
            <div className="col-12 col-lg-5">
              <label htmlFor="search" className="form-label small text-muted mb-1">Search</label>
              <input
                id="search" type="search" className="form-control" placeholder="Company or role…"
                value={searchInput} onChange={(e) => setSearchInput(e.target.value)} maxLength={100}
              />
            </div>
            <div className="col-6 col-lg-3">
              <label htmlFor="status" className="form-label small text-muted mb-1">Status</label>
              <select id="status" className="form-select" value={status} onChange={(e) => updateParams({ status: e.target.value, page: 1 })}>
                <option value="all">All statuses</option>
                {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div className="col-6 col-lg-3">
              <label htmlFor="sort" className="form-label small text-muted mb-1">Sort by</label>
              <select id="sort" className="form-select" value={sort} onChange={(e) => updateParams({ sort: e.target.value, page: 1 })}>
                {SORT_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div className="col-12 col-lg-1 d-grid">
              <button type="button" className="btn btn-outline-secondary" onClick={clearFilters} disabled={!hasFilters && sort === 'newest'}>
                Clear
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      {loading && !data && <Loader text="Loading jobs…" />}

      {data && jobs.length === 0 && !loading && (
        <div className="card border-0 shadow-sm">
          <div className="card-body text-center py-5">
            {hasFilters ? (
              <>
                <h2 className="h5">No jobs match your filters</h2>
                <p className="text-muted">Try a different search or status.</p>
                <button type="button" className="btn btn-outline-primary" onClick={clearFilters}>Clear filters</button>
              </>
            ) : (
              <>
                <h2 className="h5">No job applications yet</h2>
                <p className="text-muted">Add your first application to start tracking.</p>
                <Link to="/jobs/new" className="btn btn-primary">+ Add your first job</Link>
              </>
            )}
          </div>
        </div>
      )}

      {jobs.length > 0 && (
        // Fade the old results while the next page/filter loads
        <div className={loading ? 'opacity-50' : ''} aria-busy={loading}>
          <JobList jobs={jobs} onDelete={setJobToDelete} />
          <div className="mt-4">
            <Pagination page={data.page} pages={data.pages} onChange={(p) => updateParams({ page: p })} />
          </div>
        </div>
      )}

      <ConfirmModal
        show={Boolean(jobToDelete)}
        title="Delete job application?"
        confirmText="Delete"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setJobToDelete(null)}
      >
        {jobToDelete && (
          <p className="mb-0">
            This will permanently delete <strong>{jobToDelete.role}</strong> at <strong>{jobToDelete.company}</strong>.
          </p>
        )}
      </ConfirmModal>
    </>
  );
}
