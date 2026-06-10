import { 
  getWorkflows, 
  addWorkflow, 
  updateWorkflowStatus, 
  addAuditLog, 
  addActivityEvent 
} from "../models/db.js";

export const getAllWorkflows = (req, res) => {
  res.json({ success: true, workflows: getWorkflows() });
};

export const createWorkflow = (req, res) => {
  const { type, value, description, role } = req.body;

  if (!type || !value || !description) {
    return res.status(400).json({ success: false, message: "Type, value, and description are required" });
  }

  const newId = `WF-2026-B${Math.floor(Math.random() * 900) + 100}`;
  const newWf = {
    id: newId,
    node: description.length > 28 ? description.substring(0, 28) + "..." : description,
    class: type,
    value: value,
    risk: "EVALUATING",
    status: "PENDING"
  };

  addWorkflow(newWf);
  addAuditLog(`Request submitted: ${newId}`, "sys");
  addActivityEvent(role || "Employee", `submitted ${type} request`, "blue");

  res.status(201).json({ success: true, workflow: newWf });
};

export const handleWorkflowAction = (req, res) => {
  const { id } = req.params;
  const { action, role } = req.body; // Action: APPROVED or DENIED

  if (!action || (action !== "APPROVED" && action !== "DENIED")) {
    return res.status(400).json({ success: false, message: "Invalid action. Must be APPROVED or DENIED." });
  }

  const updatedWf = updateWorkflowStatus(id, action);
  if (!updatedWf) {
    return res.status(404).json({ success: false, message: "Workflow not found" });
  }

  addAuditLog(`Workflow ${id} resolved → ${action}`, "sys");
  addActivityEvent(role || "Manager", `${action.toLowerCase()} workflow ${id}`, action === "APPROVED" ? "emerald" : "red");

  res.json({ success: true, workflow: updatedWf });
};
export const getActiveWorkflowsCount = (req, res) => {
  const pending = getWorkflows().filter(w => w.status === "PENDING").length;
  res.json({ success: true, pendingCount: pending });
};
