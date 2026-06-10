import express from "express";
import { 
  getSystemHealth, 
  getAudits, 
  createAuditLog, 
  getSystemNotifications, 
  readAllNotifications, 
  getActivityLogs, 
  getCalendarTasks, 
  createCalendarTask 
} from "../controllers/systemController.js";

const router = express.Router();

router.get("/health", getSystemHealth);
router.get("/audits", getAudits);
router.post("/audits", createAuditLog);
router.get("/notifications", getSystemNotifications);
router.post("/notifications/read", readAllNotifications);
router.get("/activity", getActivityLogs);
router.get("/calendar", getCalendarTasks);
router.post("/calendar", createCalendarTask);

export default router;
