import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import JobForm from '../components/JobForm.jsx';
import Loader from '../components/Loader.jsx';
import Alert from '../components/Alert.jsx';
import { getJob, updateJob } from '../services/jobService.js';
import { getErrorMessage } from '../services/api.js';

export default function EditJob() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false; // don't update state if the user already left the page
    getJob(id)
      .then((data) => !ignore && setJob(data))
      .catch((err) => !ignore && setError(getErrorMessage(err)));
    return () => { ignore = true; };
  }, [id]);

  const handleSubmit = async (data) => {
    const updated = await updateJob(id, data);
    navigate('/jobs', { state: { flash: `Updated ${updated.role} at ${updated.company}.` } });
  };

  return (
    <div className="mx-auto" style={{ maxWidth: 860 }}>
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb small">
          <li className="breadcrumb-item"><Link to="/jobs">Jobs</Link></li>
          <li className="breadcrumb-item active" aria-current="page">Edit job</li>
        </ol>
      </nav>
      <div className="card border-0 shadow-sm">
        <div className="card-body p-4">
          <h1 className="h4 mb-4">Edit job application</h1>
          {error && (
            <>
              <Alert>{error}</Alert>
              <Link to="/jobs" className="btn btn-outline-primary">Back to jobs</Link>
            </>
          )}
          {!error && !job && <Loader />}
          {/* key makes the form start fresh with this job's values */}
          {job && <JobForm key={job._id} job={job} onSubmit={handleSubmit} submitText="Save changes" />}
        </div>
      </div>
    </div>
  );
}
