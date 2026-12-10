// Loads environment variables and exposes them as one config object.
// Every other file imports from here instead of reading process.env directly.

// Locally, read variables from server/.env. On Render there is no .env file
// (variables are set in the dashboard), so a missing file is fine.
try {
  process.loadEnvFile();
} catch {
  // no .env file – rely on the real environment
}

const required = ['MONGODB_URI', 'CLIENT_URL', 'JWT_SECRET', 'BREVO_API_KEY', 'SENDER_EMAIL'];
const missing = required.filter((name) => !process.env[name]);

if (missing.length > 0) {
  console.error(`Missing required environment variables: ${missing.join(', ')}`);
  console.error('Copy server/.env.example to server/.env and fill in the values.');
  process.exit(1);
}

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongodbUri: process.env.MONGODB_URI,
  // CLIENT_URL can hold several origins separated by commas,
  // e.g. "http://localhost:5173,https://my-app.vercel.app".
  // Trailing slashes are removed because browsers send origins without them.
  clientUrls: process.env.CLIENT_URL.split(',')
    .map((url) => url.trim().replace(/\/+$/, ''))
    .filter(Boolean),
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  brevoApiKey: process.env.BREVO_API_KEY,
  senderEmail: process.env.SENDER_EMAIL,
  senderName: process.env.SENDER_NAME || 'Job Tracker',
};

// Links inside emails (verify, reset) point to the frontend.
// The FIRST url in CLIENT_URL is used, so on Render put the Vercel URL first.
env.appUrl = env.clientUrls[0];

env.isProduction = env.nodeEnv === 'production';

export default env;
