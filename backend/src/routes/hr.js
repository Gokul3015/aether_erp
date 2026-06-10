import express from "express";
import { 
  getAllPersonnel, 
  onboardEmployee, 
  getHRPerformanceData,
  getHRKPIs 
} from "../controllers/hrController.js";

const router = express.Router();

router.get("/personnel", getAllPersonnel);
router.post("/personnel", onboardEmployee);
router.get("/performance", getHRPerformanceData);
router.get("/kpis", getHRKPIs);

export default router;
