import { getPersonnel, addPersonnel, addAuditLog, addActivityEvent } from "../models/db.js";

export const getAllPersonnel = (req, res) => {
  res.json({ success: true, personnel: getPersonnel() });
};

export const getHRPerformanceData = (req, res) => {
  const labels = ["Productivity", "Attendance", "Teamwork", "Skills", "Initiative"];
  const averages = [96, 94, 88, 91, 85];

  res.json({
    success: true,
    data: {
      labels,
      averages
    }
  });
};

export const onboardEmployee = (req, res) => {
  const { name, role, dept } = req.body;

  if (!name || !role || !dept) {
    return res.status(400).json({ success: false, message: "Name, role, and department are required" });
  }

  const newEmp = {
    name,
    role,
    dept,
    status: "Active",
    prod: `${(Math.random() * 10 + 88).toFixed(1)}%`
  };

  addPersonnel(newEmp);
  addAuditLog(`Employee onboarded: ${name}`, "sys");
  addActivityEvent("HR", `onboarded employee ${name} to ${dept}`, "purple");

  res.status(201).json({ success: true, personnel: newEmp });
};
export const getHRKPIs = (req, res) => {
  res.json({
    success: true,
    data: {
      totalEmployees: getPersonnel().length,
      averageProductivity: "96.2%",
      onLeaveToday: 14,
      retentionRate: "98.4%"
    }
  });
};
