// In-Memory Database Store for ERP application

let workflowQueue = [
  { id: "WF-2026-A9", node: "Strategic Tech Acquisition", class: "Procurement", value: "$850,000", risk: "LOW", status: "PENDING" },
  { id: "WF-2026-A12", node: "Asia Pacific Travel Cluster", class: "Expense", value: "$12,450", risk: "UNUSUAL", status: "PENDING" },
  { id: "WF-2026-A15", node: "Dev Ecosystem Expansion", class: "Leave Request", value: "14 Days", risk: "STABLE", status: "PENDING" }
];

let systemAuditLogs = [
  { time: "08:12:44", msg: "Quantum security framework initialized.", type: "sys" },
  { time: "08:14:02", msg: "Cross-border database alignment handshake complete.", type: "sync" }
];

let samplePersonnelDatabase = [
  { name: "Seraphina Vance", role: "Quantum Architecture Lead", dept: "Engineering", status: "Active", prod: "98.4%" },
  { name: "Kaelen Drake", role: "Principal Risk Synthesizer", dept: "Finance", status: "Active", prod: "91.2%" },
  { name: "Evelyn Thorne", role: "Human Systems Matrix Lead", dept: "HR", status: "Remote", prod: "94.0%" },
  { name: "Marcus Chen", role: "Operations Coordinator", dept: "Operations", status: "Active", prod: "89.7%" },
  { name: "Aria Storm", role: "Data Compliance Officer", dept: "Finance", status: "On Leave", prod: "96.1%" }
];

let invoiceData = [
  { id: "INV-2026-891", vendor: "TechCore Systems", amount: "$124,500", date: "Jun 05", status: "PAID" },
  { id: "INV-2026-892", vendor: "NovaTech Global", amount: "$89,200", date: "Jun 07", status: "ANOMALY" },
  { id: "INV-2026-893", vendor: "Apex Solutions", amount: "$45,000", date: "Jun 08", status: "PENDING" },
  { id: "INV-2026-894", vendor: "DataStream Inc", amount: "$230,100", date: "Jun 09", status: "PAID" }
];

let notifications = [
  { id: 1, title: "Invoice Anomaly Detected", msg: "INV-2026-892 flagged for duplicate billing.", type: "error", time: "2m ago", read: false },
  { id: 2, title: "Workflow Approved", msg: "WF-2026-A9 approved by AI routing system.", type: "success", time: "15m ago", read: false },
  { id: 3, title: "System Health Alert", msg: "CPU load exceeded 80% threshold briefly.", type: "warning", time: "1h ago", read: false },
  { id: 4, title: "New Employee Joined", msg: "Marcus Chen onboarded to Operations.", type: "info", time: "3h ago", read: true }
];

let activityFeed = [
  { user: "Admin", action: "approved workflow WF-2026-A9", time: "2m ago", color: "emerald" },
  { user: "Finance", action: "uploaded 3 invoices to ledger", time: "12m ago", color: "blue" },
  { user: "HR", action: "updated personnel records", time: "28m ago", color: "purple" },
  { user: "System", action: "auto-processed 14 workflows via AI", time: "1h ago", color: "cyan" },
  { user: "Manager", action: "scheduled Q2 Strategy Sync", time: "2h ago", color: "amber" }
];

let calendarEvents = [
  { id: 1, desc: "Aether Q2 Strategy Alignment", type: "Strategy" },
  { id: 2, desc: "Compliance Core Encryption Audit", type: "Security" },
  { id: 3, desc: "Liquidity Margin Balance Sweep", type: "Finance" }
];

// Utility functions
export const getWorkflows = () => workflowQueue;
export const addWorkflow = (wf) => {
  workflowQueue.unshift(wf);
  return wf;
};
export const updateWorkflowStatus = (id, status) => {
  const item = workflowQueue.find(w => w.id === id);
  if (item) {
    item.status = status;
    return item;
  }
  return null;
};

export const getAuditLogs = () => systemAuditLogs;
export const addAuditLog = (msg, type = "sys") => {
  const d = new Date();
  const time = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}`;
  const log = { time, msg, type };
  systemAuditLogs.unshift(log);
  return log;
};

export const getPersonnel = () => samplePersonnelDatabase;
export const addPersonnel = (p) => {
  samplePersonnelDatabase.push(p);
  return p;
};

export const getInvoices = () => invoiceData;
export const addInvoice = (inv) => {
  invoiceData.unshift(inv);
  return inv;
};

export const getNotifications = () => notifications;
export const markNotificationsAsRead = () => {
  notifications.forEach(n => n.read = true);
  return notifications;
};

export const getActivityFeed = () => activityFeed;
export const addActivityEvent = (user, action, color) => {
  const event = { user, action, time: "just now", color };
  activityFeed.unshift(event);
  if (activityFeed.length > 10) activityFeed.pop();
  return event;
};

export const getCalendarEvents = () => calendarEvents;
export const addCalendarEvent = (desc, type = "Custom") => {
  const newEvent = { id: Date.now(), desc, type };
  calendarEvents.unshift(newEvent);
  return newEvent;
};
