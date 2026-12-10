import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';
import { formatDate, formatDateTime } from '../utils/jobHelpers.js';

// Shows jobs as a table on medium+ screens and as cards on phones.
export default function JobList({ jobs, onDelete }) {
  return (
    <>
      {/* Table: tablets and desktops */}
      <div className="card border-0 shadow-sm d-none d-md-block">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th scope="col">Company</th>
                <th scope="col">Role</th>
                <th scope="col">Status</th>
                <th scope="col">Applied</th>
                <th scope="col">Interview</th>
                <th scope="col" className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={job._id}>
                  <td className="fw-semibold">
                    {job.company}
                    {job.notes && <div className="small text-muted fw-normal text-truncate notes-preview" title={job.notes}>{job.notes}</div>}
                  </td>
                  <td>{job.role}</td>
                  <td><StatusBadge status={job.status} /></td>
                  <td className="text-nowrap">{formatDate(job.appliedDate)}</td>
                  <td className="text-nowrap">{job.interviewDate ? formatDateTime(job.interviewDate) : <span className="text-muted">—</span>}</td>
                  <td className="text-end text-nowrap">
                    <Link to={`/jobs/${job._id}/edit`} className="btn btn-sm btn-outline-primary me-2">Edit</Link>
                    <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => onDelete(job)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cards: phones */}
      <div className="d-md-none d-flex flex-column gap-3">
        {jobs.map((job) => (
          <div key={job._id} className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start gap-2">
                <div className="min-w-0">
                  <h2 className="h6 mb-0 text-truncate">{job.company}</h2>
                  <div className="text-muted small text-truncate">{job.role}</div>
                </div>
                <StatusBadge status={job.status} />
              </div>
              <dl className="row small mt-3 mb-2">
                <dt className="col-5 text-muted fw-normal">Applied</dt>
                <dd className="col-7 mb-1">{formatDate(job.appliedDate)}</dd>
                <dt className="col-5 text-muted fw-normal">Interview</dt>
                <dd className="col-7 mb-1">{job.interviewDate ? formatDateTime(job.interviewDate) : '—'}</dd>
              </dl>
              {job.notes && <p className="small text-muted notes-clamp mb-3">{job.notes}</p>}
              <div className="d-flex gap-2">
                <Link to={`/jobs/${job._id}/edit`} className="btn btn-sm btn-outline-primary flex-fill">Edit</Link>
                <button type="button" className="btn btn-sm btn-outline-danger flex-fill" onClick={() => onDelete(job)}>Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
