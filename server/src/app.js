import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import env from './config/env.js';
import healthRoutes from './routes/healthRoutes.js';
import { getRoot } from './controllers/healthController.js';
import authRoutes from './routes/authRoutes.js';
import jobRoutes from './routes/jobRoutes.js';
import notFound from './middleware/notFound.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();

// Render puts a proxy in front of the app. Trusting one proxy hop lets
// req.ip be the real visitor's IP (needed later by express-rate-limit).
app.set('trust proxy', 1);

// --- Global middleware (runs on every request, in this order) ---
app.use(helmet()); // sets safe HTTP security headers
app.use(
  cors({
    // Only these browser origins (e.g. the Vercel frontend) may call the API.
    // Requests with no Origin header (Postman, curl, cron-job.org) are allowed.
    origin: env.clientUrls,
  }),
);
app.use(express.json({ limit: '10kb' })); // parse JSON bodies into req.body
// Log each request: colourful locally, plain one-liners on Render (visible in its Logs tab).
app.use(morgan(env.isProduction ? 'short' : 'dev'));

// --- Routes ---
app.get('/', getRoot);
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);

// --- Error handling (must come after the routes) ---
app.use(notFound);
app.use(errorHandler);

export default app;
