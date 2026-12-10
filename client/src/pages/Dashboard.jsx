import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Loader from '../components/Loader.jsx';
import Alert from '../components/Alert.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import useAuth from '../hooks/useAuth.js';
import { getJobStats } from '../services/jobService.js';
import { getErrorMessage } from '../services/api.js';
import { STATUSES, formatDateTime } from '../utils/jobHelpers.js';

function StatCard({ label, value, color, to }) {
  return (
    <Link to={to} className="card border-0 shadow-sm h-100 text-decoration-none stat-card">
      <div className={`card-body border-start border-4 border-${color} rounded-start`}>
        <div className="text-muted small text-uppercase fw-semibold">{label}</div>
        <div className="display-6 fw-bold text-body">{value}</div>
      </div>
    </Link>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    getJobStats()
      .then((result) => !ignore && setData(result))
      .catch((err) => !ignore && setError(getErrorMessage(err)));
    return () => { ignore = true; };
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!data) return <Loader text="Loading dashboard…" />;

  const { total, byStatus } = data.stats;
  const progressed = byStatus.interview + byStatus.offer;
  const responseRate = total ? Math.round((progressed / total) * 100) : 0;

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 className="h3 mb-0">Hi, {user.name} 👋</h1>
          <div className="text-muted">Here&apos;s how your job search is going.</div>
        </div>
        <Link to="/jobs/new" className="btn btn-primary">+ Add job</Link>
      </div>

      {total === 0 ? (
        <div className="card border-0 shadow-sm">
          <div className="card-body text-center py-5">
            <h2 className="h5">Welcome to Job Tracker!</h2>
            <p className="text-muted">Add your first job application and your stats will show up here.</p>
            <Link to="/jobs/new" className="btn btn-primary">+ Add your first job</Link>
          </div>
        </div>
      ) : (
        <>
          {/* Stat cards: 2 per row on phones, 5 in a row on large screens */}
          <div className="row row-cols-2 row-cols-md-3 row-cols-xl-5 g-3 mb-4">
            <div className="col"><StatCard label="Total" value={total} color="secondary" to="/jobs" /></div>
            {STATUSES.map((s) => (
              <div className="col" key={s.value}>
                <StatCard label={s.label} value={byStatus[s.value]} color={s.color} to={`/jobs?status=${s.value}`} />
              </div>
            ))}
          </div>

          <div className="row g-3">
            <div className="col-lg-8">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-header bg-white border-0 pt-3 d-flex justify-content-between align-items-center">
                  <h2 className="h6 mb-0">Upcoming interviews</h2>
                  <Link to="/jobs?status=interview&sort=interviewDate" className="small">View all</Link>
                </div>
                {data.upcomingInterviews.length === 0 ? (
                  <div className="card-body text-muted">No upcoming interviews. Add an interview date to a job to see it here.</div>
                ) : (
                  <ul className="list-group list-group-flush">
                    {data.upcomingInterviews.map((job) => (
                      <li key={job._id} className="list-group-item d-flex justify-content-between align-items-center gap-2">
                        <div className="min-w-0">
                          <Link to={`/jobs/${job._id}/edit`} className="fw-semibold text-decoration-none d-block text-truncate">
                            {job.company}
                          </Link>
                          <div className="small text-muted text-truncate">{job.role}</div>
                        </div>
                        <div className="text-end flex-shrink-0">
                          <div className="small fw-semibold">{formatDateTime(job.interviewDate)}</div>
                          <StatusBadge status={job.status} />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="col-lg-4">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <h2 className="h6">Progress</h2>
                  <p className="text-muted small mb-2">Applications that reached an interview or offer</p>
                  <div className="d-flex align-items-baseline gap-2 mb-2">
                    <span className="display-6 fw-bold">{responseRate}%</span>
                    <span className="text-muted small">({progressed} of {total})</span>
                  </div>
                  {/* Stacked bar: share of each status */}
                  <div className="progress-stacked mb-3" style={{ height: 10 }}>
                    {STATUSES.map((s) => (
                      <div
                        key={s.value}
                        className="progress"
                        role="progressbar"
                        aria-label={s.label}
                        aria-valuenow={byStatus[s.value]}
                        aria-valuemin="0"
                        aria-valuemax={total}
                        style={{ width: `${(byStatus[s.value] / total) * 100}%` }}
                      >
                        <div className={`progress-bar bg-${s.color}`} />
                      </div>
                    ))}
                  </div>
                  <ul className="list-unstyled small mb-0">
                    {STATUSES.map((s) => (
                      <li key={s.value} className="d-flex justify-content-between">
                        <span><span className={`legend-dot bg-${s.color}`} /> {s.label}</span>
                        <span className="fw-semibold">{byStatus[s.value]}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
