import mongoose from "mongoose";
import { config } from "./env.js";
export async function connectDB() {
  mongoose.set("bufferCommands", false);
  await mongoose.connect(config.MONGODB_URI, {
    dbName: "studydesk",
    serverSelectionTimeoutMS: 10000,
  });
}
