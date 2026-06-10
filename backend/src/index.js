import express from "express";
import cors from "cors";
import { PORT } from "./config/config.js";
import authRoutes from "./routes/auth.js";
import workflowRoutes from "./routes/workflows.js";
import financeRoutes from "./routes/finance.js";
import hrRoutes from "./routes/hr.js";
import systemRoutes from "./routes/system.js";
import { errorHandler } from "./middleware/errorMiddleware.js";

const app = express();

// Configure CORS
app.use(cors());

// Body Parser
app.use(express.json());

// Base health route
app.get("/healthz", (req, res) => {
  res.json({ status: "ok", service: "Aether ERP Systems Engine" });
});

// Configure API Routing
app.use("/api/auth", authRoutes);
app.use("/api/workflows", workflowRoutes);
app.use("/api/finance", financeRoutes);
app.use("/api/hr", hrRoutes);
app.use("/api/system", systemRoutes);

// Error Handling Middleware
app.use(errorHandler);

// Listen on Port
app.listen(PORT, () => {
  console.log(`=============================================`);
  console.log(` AETHER ERP BACKEND CORE RUNNING ON PORT ${PORT}`);
  console.log(`=============================================`);
});
