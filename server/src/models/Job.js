import mongoose from 'mongoose';

export const JOB_STATUSES = ['applied', 'interview', 'offer', 'rejected'];

const jobSchema = new mongoose.Schema(
  {
    // Owner of this job application. Every query filters by this field,
    // which is how each user only ever sees their own jobs.
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    company: {
      type: String,
      required: [true, 'Company is required'],
      trim: true,
      maxlength: [100, 'Company must be at most 100 characters'],
    },
    role: {
      type: String,
      required: [true, 'Role is required'],
      trim: true,
      maxlength: [100, 'Role must be at most 100 characters'],
    },
    status: {
      type: String,
      enum: { values: JOB_STATUSES, message: 'Invalid status: {VALUE}' },
      default: 'applied',
    },
    appliedDate: {
      type: Date,
      default: Date.now,
    },
    interviewDate: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [2000, 'Notes must be at most 2000 characters'],
      default: '',
    },
    // Set to true once the interview reminder email has been sent,
    // so the daily reminder run never emails the same interview twice.
    reminderSent: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  },
);

// Indexes = lookup tables that make common queries fast.
jobSchema.index({ user: 1, status: 1 }); // filter by status + dashboard stats
jobSchema.index({ user: 1, createdAt: -1 }); // default "newest first" list
jobSchema.index({ reminderSent: 1, interviewDate: 1 }); // daily reminder run

const Job = mongoose.model('Job', jobSchema);

export default Job;
