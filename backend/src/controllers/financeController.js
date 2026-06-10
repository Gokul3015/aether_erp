import { 
  getInvoices, 
  addInvoice, 
  addWorkflow, 
  addAuditLog, 
  addActivityEvent 
} from "../models/db.js";

export const getAllInvoices = (req, res) => {
  res.json({ success: true, invoices: getInvoices() });
};

export const simulateOCR = (req, res) => {
  const newId = `INV-2026-X${Math.floor(Math.random() * 900) + 100}`;
  const amountVal = Math.floor(Math.random() * 100000) + 5000;
  const todayDate = `Jun ${new Date().getDate()}`;
  
  const newInvoice = {
    id: newId,
    vendor: "AI OCR Ingest",
    amount: `$${amountVal.toLocaleString()}`,
    date: todayDate,
    status: "PENDING"
  };

  addInvoice(newInvoice);
  
  // Corresponding workflow
  const wfId = newId.replace("INV", "WF");
  const newWf = {
    id: wfId,
    node: "AI OCR Invoice",
    class: "Invoice Auto-Scan",
    value: "See Finance",
    risk: "EVALUATING",
    status: "PENDING"
  };
  addWorkflow(newWf);

  addAuditLog(`OCR document processed: ${newId}`, "sys");
  addActivityEvent("Finance", `uploaded invoice ${newId} to ledger`, "blue");

  res.status(201).json({ 
    success: true, 
    invoice: newInvoice,
    workflow: newWf
  });
};

export const getCashflowData = (req, res) => {
  // Original mock cashflow data (multiplied by 1000 in frontend)
  const inflow = [320000, 410000, 290000, 520000, 480000, 610000];
  const outflow = [210000, 280000, 190000, 340000, 310000, 390000];
  const labels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];

  res.json({
    success: true,
    data: {
      labels,
      inflow,
      outflow
    }
  });
};
export const getFinanceKPIs = (req, res) => {
  res.json({
    success: true,
    data: {
      grossRevenue: 14892400,
      operationalCost: 4100000,
      headcount: 1482,
      optimization: 85
    }
  });
};
