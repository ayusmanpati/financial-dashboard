import mongoose from "mongoose";
import env from "../config/env.js";

const connectDB = async () => {
  if (!env.mongoUri) {
    throw new Error("MONGO_URI is missing in environment variables.");
  }

  await mongoose.connect(env.mongoUri);
  console.log("✅ MongoDB connected successfully.");
};

export default connectDB;
