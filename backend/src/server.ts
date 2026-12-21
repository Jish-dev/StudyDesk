
import mongoose from "mongoose";
import { app } from "./app.js";
import { config } from "./config/env.js";
import { connectDB } from "./config/database.js";
import { User } from "./models/user.js";
import { Workspace } from "./models/workspace.js";

try {
  console.log("Starting StudyDesk API...");
  console.log("Environment:", config.production ? "Production" : "Development");

  await connectDB();

  console.log("Initializing database indexes...");
  await Promise.all([User.init(), Workspace.init()]);

  const server = app.listen(
    config.PORT,
    "0.0.0.0",
    () => {
      console.log("StudyDesk API listening on port", config.PORT);
    },
  );

  const shutdown = () => {
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  };

  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);

} catch (error) {
  console.error("=================================");
  console.error("STUDYDESK STARTUP FAILED");
  console.error("=================================");

  if (error instanceof Error) {
    console.error("Error name:", error.name);
    console.error("Error message:", error.message);
    console.error("Error stack:", error.stack);
  } else {
    console.error("Unknown error:", error);
  }

  await mongoose.disconnect().catch(() => {});
  process.exit(1);
}
