import express from "express";
import { 
  getAllInvoices, 
  simulateOCR, 
  getCashflowData,
  getFinanceKPIs
} from "../controllers/financeController.js";

const router = express.Router();

router.get("/invoices", getAllInvoices);
router.post("/ocr", simulateOCR);
router.get("/cashflow", getCashflowData);
router.get("/kpis", getFinanceKPIs);

export default router;
