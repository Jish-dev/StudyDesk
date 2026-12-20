import mongoose from "mongoose";
import { app } from "./app.js";
import { config } from "./config/env.js";
import { connectDB } from "./config/database.js";
import { User } from "./models/user.js";
import { Workspace } from "./models/workspace.js";
try {
  await connectDB();
  await Promise.all([User.init(), Workspace.init()]);
  const server = app.listen(
    config.PORT,
    config.production ? "0.0.0.0" : "127.0.0.1",
    () => console.log("StudyDesk API listening on port", config.PORT),
  );
  const shutdown = () =>
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
} catch {
  console.error(
    "Cannot start StudyDesk. Check the MongoDB connection and database permissions.",
  );
  await mongoose.disconnect();
  process.exitCode = 1;
}
