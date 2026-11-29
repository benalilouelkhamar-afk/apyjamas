/* Application Express (séparée du serveur pour pouvoir la tester) */
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import path from "node:path";
import fs from "node:fs";
import { env, ROOT } from "./config/env.js";
import api from "./routes/index.js";
import { errorHandler, notFound } from "./middlewares/errorHandler.js";

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  if (env.onVercel || env.nodeEnv === "production") app.set("trust proxy", 1);
  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" }, contentSecurityPolicy: false }));
  app.use(cors({ origin: env.corsOrigin }));
  app.use(express.json({ limit: "1mb" }));
  if (!env.isTest) app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));

  app.use("/uploads", express.static(env.uploadDir, { maxAge: "7d" }));
  app.use("/api", api);
  app.use("/api", notFound);

  /* production : sert le build du frontend s'il est présent (../frontend/dist) */
  const dist = path.resolve(ROOT, "../frontend/dist");
  if (fs.existsSync(dist)) {
    app.use(express.static(dist, { index: false, maxAge: "1h" }));
    app.get(/^(?!\/api|\/uploads).*/, (req, res) => res.sendFile(path.join(dist, "index.html")));
  }

  app.use(errorHandler);
  return app;
}
