export const PORT = process.env.PORT || 5000;

export const SECURITY_MATRIX = {
  credentials: {
    Admin: "admin123",
    Manager: "manager123",
    Finance: "finance123",
    HR: "hr123",
    Employee: "employee123"
  },
  mfaToken: "12345",
  inactivityTimeout: 300000 // 5 minutes
};
