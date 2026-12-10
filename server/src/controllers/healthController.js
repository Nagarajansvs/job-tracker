import mongoose from 'mongoose';

// GET /  – friendly reply when someone opens the bare API URL in a browser.
export const getRoot = (req, res) => {
  res.json({ name: 'Job Tracker API', status: 'running', health: '/api/health' });
};

// GET /api/health – quick check that the API (and its DB connection) is up.
export const getHealth = (req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;

  res.status(dbConnected ? 200 : 503).json({
    status: dbConnected ? 'ok' : 'degraded',
    database: dbConnected ? 'connected' : 'disconnected',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
};
