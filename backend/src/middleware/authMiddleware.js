export const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ success: false, message: "Authorization token missing" });
  }
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, message: "Invalid token format" });
  }
  // Extract token
  const token = authHeader.split(" ")[1];
  if (token === "mock-jwt-token-aether-erp-core") {
    next();
  } else {
    return res.status(403).json({ success: false, message: "Access forbidden. Invalid token." });
  }
};
