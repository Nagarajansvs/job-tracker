import { Link, useNavigate } from 'react-router-dom';
import JobForm from '../components/JobForm.jsx';
import { createJob } from '../services/jobService.js';

export default function AddJob() {
  const navigate = useNavigate();

  const handleSubmit = async (data) => {
    const job = await createJob(data);
    navigate('/jobs', { state: { flash: `Added ${job.role} at ${job.company}.` } });
  };

  return (
    <div className="mx-auto" style={{ maxWidth: 860 }}>
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb small">
          <li className="breadcrumb-item"><Link to="/jobs">Jobs</Link></li>
          <li className="breadcrumb-item active" aria-current="page">Add job</li>
        </ol>
      </nav>
      <div className="card border-0 shadow-sm">
        <div className="card-body p-4">
          <h1 className="h4 mb-4">Add a job application</h1>
          <JobForm onSubmit={handleSubmit} submitText="Add job" />
        </div>
      </div>
    </div>
  );
}
