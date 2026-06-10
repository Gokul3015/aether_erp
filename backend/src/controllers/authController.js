import { SECURITY_MATRIX } from "../config/config.js";
import { addAuditLog } from "../models/db.js";

export const login = (req, res) => {
  const { role, password } = req.body;
  
  if (!role || !password) {
    return res.status(400).json({ success: false, message: "Role and password are required" });
  }

  const expectedPassword = SECURITY_MATRIX.credentials[role];
  if (expectedPassword === password) {
    return res.json({ success: true, message: "MFA challenge initiated" });
  } else {
    addAuditLog(`Unauthorized entry attempt: ${role}`, "alert");
    return res.status(401).json({ success: false, message: "Access key invalid. Please check your credentials." });
  }
};

export const verifyMFA = (req, res) => {
  const { role, code } = req.body;

  if (!role || !code) {
    return res.status(400).json({ success: false, message: "Role and MFA code are required" });
  }

  if (code === SECURITY_MATRIX.mfaToken) {
    const userDisplayName = `${role} // OPERATOR`;
    addAuditLog(`Session initialized: [${role}]`, "sys");
    return res.json({
      success: true,
      user: userDisplayName,
      role: role,
      token: "mock-jwt-token-aether-erp-core"
    });
  } else {
    return res.status(401).json({ success: false, message: "MFA token invalid. Please try again." });
  }
};
