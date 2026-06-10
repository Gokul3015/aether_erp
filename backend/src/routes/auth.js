import express from "express";
import { login, verifyMFA } from "../controllers/authController.js";

const router = express.Router();

router.post("/login", login);
router.post("/mfa", verifyMFA);

export default router;
