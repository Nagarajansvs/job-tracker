// Entry point: connect to the database first, then start accepting requests.
import env from "./config/env.js";
import connectDB from "./config/db.js";
import app from "./app.js";

const start = async () => {
  try {
    await connectDB();
    app.listen(env.port, () => {
      console.log(`Server running in ${env.nodeEnv} mode on port ${env.port}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
};

start();
