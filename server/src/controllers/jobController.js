import Job, { JOB_STATUSES } from '../models/Job.js';
import AppError from '../utils/AppError.js';

// Only these fields may be set by the client. Anything else in the body
// (e.g. "user" or "reminderSent") is ignored, so nobody can move a job to
// another account or fake the reminder flag.
const EDITABLE_FIELDS = ['company', 'role', 'status', 'appliedDate', 'interviewDate', 'notes'];

const pickEditable = (body) =>
  Object.fromEntries(Object.entries(body).filter(([key]) => EDITABLE_FIELDS.includes(key)));

// A query string like ?status=a&status=b arrives as an array; use the first value.
const single = (value) => (Array.isArray(value) ? value[0] : value);

// Turns user text into a safe "contains" search (so "c++" doesn't break the regex).
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const SORTS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  company: { company: 1, createdAt: -1 },
  interviewDate: { interviewDate: 1, createdAt: -1 },
};

// Finds a job by id that belongs to the logged-in user, or throws 404.
// Someone else's job also gives 404 (not 403), so ids of other users'
// jobs can't even be confirmed to exist.
const findOwnJob = async (req) => {
  const job = await Job.findOne({ _id: req.params.id, user: req.user._id });
  if (!job) throw new AppError('Job not found', 404);
  return job;
};

// GET /api/jobs?search=&status=&sort=&page=&limit=
export const getJobs = async (req, res) => {
  const search = single(req.query.search)?.trim();
  const status = single(req.query.status) || 'all';
  const sort = single(req.query.sort) || 'newest';
  const page = Number(single(req.query.page)) || 1;
  const limit = Number(single(req.query.limit)) || 10;

  const filter = { user: req.user._id };
  if (status !== 'all') filter.status = status;
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i'); // 'i' = ignore case
    filter.$or = [{ company: pattern }, { role: pattern }];
  }

  // Run the page query and the total count at the same time.
  const [jobs, total] = await Promise.all([
    Job.find(filter)
      .sort(SORTS[sort])
      .collation({ locale: 'en', strength: 2 }) // case-insensitive sorting for company
      .skip((page - 1) * limit)
      .limit(limit),
    Job.countDocuments(filter),
  ]);

  res.json({
    success: true,
    jobs,
    total,
    page,
    limit,
    pages: Math.ceil(total / limit),
  });
};

// GET /api/jobs/stats  – numbers for the dashboard
export const getStats = async (req, res) => {
  const [grouped, upcomingInterviews] = await Promise.all([
    // Count this user's jobs per status, e.g. [{ _id: 'applied', count: 4 }, ...]
    Job.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    // Next 5 interviews from now on (ignoring rejected applications)
    Job.find({
      user: req.user._id,
      interviewDate: { $gte: new Date() },
      status: { $ne: 'rejected' },
    })
      .sort({ interviewDate: 1 })
      .limit(5)
      .select('company role status interviewDate'),
  ]);

  // Start every status at 0 so the dashboard always gets all keys.
  const byStatus = Object.fromEntries(JOB_STATUSES.map((s) => [s, 0]));
  grouped.forEach(({ _id, count }) => {
    byStatus[_id] = count;
  });
  const total = Object.values(byStatus).reduce((sum, n) => sum + n, 0);

  res.json({ success: true, stats: { total, byStatus }, upcomingInterviews });
};

// GET /api/jobs/:id
export const getJob = async (req, res) => {
  const job = await findOwnJob(req);
  res.json({ success: true, job });
};

// POST /api/jobs
export const createJob = async (req, res) => {
  const job = await Job.create({ ...pickEditable(req.body), user: req.user._id });
  res.status(201).json({ success: true, job });
};

// PATCH /api/jobs/:id  – send only the fields you want to change
export const updateJob = async (req, res) => {
  const job = await findOwnJob(req);
  const updates = pickEditable(req.body);

  // If the interview was rescheduled (or cleared), allow a fresh reminder.
  if ('interviewDate' in updates) {
    const oldTime = job.interviewDate?.getTime() ?? null;
    const newTime = updates.interviewDate?.getTime() ?? null;
    if (oldTime !== newTime) job.reminderSent = false;
  }

  job.set(updates);
  await job.save(); // save() runs the schema validation again
  res.json({ success: true, job });
};

// DELETE /api/jobs/:id
export const deleteJob = async (req, res) => {
  const job = await Job.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!job) throw new AppError('Job not found', 404);
  res.json({ success: true, message: 'Job deleted', id: job._id });
};
