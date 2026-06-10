import express from "express";
import { 
  getAllWorkflows, 
  createWorkflow, 
  handleWorkflowAction,
  getActiveWorkflowsCount 
} from "../controllers/workflowController.js";

const router = express.Router();

router.get("/", getAllWorkflows);
router.post("/", createWorkflow);
router.get("/pending-count", getActiveWorkflowsCount);
router.post("/:id/action", handleWorkflowAction);

export default router;
