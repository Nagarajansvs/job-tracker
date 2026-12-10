import mongoose from 'mongoose';
import env from './env.js';

// Opens the connection to MongoDB Atlas. Called once at startup by server.js.
const connectDB = async () => {
  const conn = await mongoose.connect(env.mongodbUri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
};

export default connectDB;
