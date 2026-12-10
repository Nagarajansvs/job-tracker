import { Router } from 'express';
import {
  getJobs,
  getStats,
  getJob,
  createJob,
  updateJob,
  deleteJob,
} from '../controllers/jobController.js';
import {
  createJobRules,
  updateJobRules,
  jobIdRule,
  listJobsRules,
} from '../validators/jobValidators.js';
import validate from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// Every job route needs a logged-in user.
router.use(protect);

router.get('/', listJobsRules, validate, getJobs);
router.post('/', createJobRules, validate, createJob);

// '/stats' must come before '/:id', otherwise Express would treat
// the word "stats" as a job id.
router.get('/stats', getStats);

router.get('/:id', jobIdRule, validate, getJob);
router.patch('/:id', jobIdRule, updateJobRules, validate, updateJob);
router.delete('/:id', jobIdRule, validate, deleteJob);

export default router;
