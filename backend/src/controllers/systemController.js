import { 
  getAuditLogs, 
  addAuditLog, 
  getNotifications, 
  markNotificationsAsRead, 
  getActivityFeed, 
  getCalendarEvents, 
  addCalendarEvent 
} from "../models/db.js";

// Telemetry health simulation
export const getSystemHealth = (req, res) => {
  const cpu = Math.floor(Math.random() * 40) + 20; // 20% - 60%
  const mem = Math.floor(Math.random() * 30) + 55; // 55% - 85%
  const latency = Math.floor(Math.random() * 20) + 8; // 8ms - 28ms
  
  res.json({
    success: true,
    data: {
      cpuLoad: cpu,
      memAllocation: mem,
      apiLatency: latency,
      uptime: "99.97%",
      budgetSafeMargin: "81.4%"
    }
  });
};

export const getAudits = (req, res) => {
  res.json({ success: true, audits: getAuditLogs() });
};

export const createAuditLog = (req, res) => {
  const { msg, type } = req.body;
  if (!msg) {
    return res.status(400).json({ success: false, message: "Log message is required" });
  }
  const log = addAuditLog(msg, type || "sys");
  res.status(201).json({ success: true, audit: log });
};

export const getSystemNotifications = (req, res) => {
  res.json({ success: true, notifications: getNotifications() });
};

export const readAllNotifications = (req, res) => {
  const updated = markNotificationsAsRead();
  res.json({ success: true, notifications: updated });
};

export const getActivityLogs = (req, res) => {
  res.json({ success: true, activities: getActivityFeed() });
};

export const getCalendarTasks = (req, res) => {
  res.json({ success: true, events: getCalendarEvents() });
};

export const createCalendarTask = (req, res) => {
  const { desc, type } = req.body;
  if (!desc) {
    return res.status(400).json({ success: false, message: "Description is required" });
  }
  const event = addCalendarEvent(desc, type || "Custom");
  res.status(201).json({ success: true, event });
};
