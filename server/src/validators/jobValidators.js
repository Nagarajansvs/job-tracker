import { body, param, query } from 'express-validator';
import { JOB_STATUSES } from '../models/Job.js';

export const SORT_OPTIONS = ['newest', 'oldest', 'company', 'interviewDate'];
export const MAX_LIMIT = 50;

// Rules shared by create and update. `isUpdate` makes every field optional,
// because a PATCH may send only the fields being changed.
const jobBodyRules = (isUpdate) => {
  const required = (chain, label) =>
    isUpdate
      ? chain.optional().trim().notEmpty().withMessage(`${label} cannot be empty`)
      : chain.trim().notEmpty().withMessage(`${label} is required`);

  return [
    required(body('company'), 'Company')
      .isLength({ max: 100 }).withMessage('Company must be at most 100 characters'),
    required(body('role'), 'Role')
      .isLength({ max: 100 }).withMessage('Role must be at most 100 characters'),
    body('status')
      .optional()
      .isIn(JOB_STATUSES).withMessage(`Status must be one of: ${JOB_STATUSES.join(', ')}`),
    body('appliedDate')
      .optional()
      .isISO8601().withMessage('Applied date must be a valid date (e.g. 2026-12-10)')
      .toDate(),
    // interviewDate may be null to clear it
    body('interviewDate')
      .optional({ values: 'null' })
      .isISO8601().withMessage('Interview date must be a valid date (e.g. 2026-12-15T10:00)')
      .toDate(),
    body('notes')
      .optional()
      .isString().withMessage('Notes must be text')
      .isLength({ max: 2000 }).withMessage('Notes must be at most 2000 characters'),
  ];
};

export const createJobRules = jobBodyRules(false);
export const updateJobRules = jobBodyRules(true);

export const jobIdRule = [
  param('id').isMongoId().withMessage('Invalid job id'),
];

export const listJobsRules = [
  query('search')
    .optional()
    .isString().withMessage('Search must be text')
    .isLength({ max: 100 }).withMessage('Search must be at most 100 characters'),
  query('status')
    .optional()
    .isIn([...JOB_STATUSES, 'all']).withMessage(`Status must be one of: all, ${JOB_STATUSES.join(', ')}`),
  query('sort')
    .optional()
    .isIn(SORT_OPTIONS).withMessage(`Sort must be one of: ${SORT_OPTIONS.join(', ')}`),
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a whole number of 1 or more'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: MAX_LIMIT }).withMessage(`Limit must be between 1 and ${MAX_LIMIT}`),
];
