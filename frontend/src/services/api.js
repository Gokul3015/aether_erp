const API_BASE_URL = "http://localhost:5000/api";

const getHeaders = () => {
  const headers = {
    "Content-Type": "application/json"
  };
  const token = localStorage.getItem("aether_token");
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
};

const request = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    ...options,
    headers: {
      ...getHeaders(),
      ...options.headers
    }
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Something went wrong");
    }
    return data;
  } catch (error) {
    console.error(`API Error on ${endpoint}:`, error);
    throw error;
  }
};

export const api = {
  // Auth
  auth: {
    login: (role, password) => request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ role, password })
    }),
    verifyMFA: (role, code) => request("/auth/mfa", {
      method: "POST",
      body: JSON.stringify({ role, code })
    })
  },

  // Workflows
  workflows: {
    getAll: () => request("/workflows"),
    create: (type, value, description, role) => request("/workflows", {
      method: "POST",
      body: JSON.stringify({ type, value, description, role })
    }),
    pendingCount: () => request("/workflows/pending-count"),
    processAction: (id, action, role) => request(`/workflows/${id}/action`, {
      method: "POST",
      body: JSON.stringify({ action, role })
    })
  },

  // Finance
  finance: {
    getInvoices: () => request("/finance/invoices"),
    simulateOCR: () => request("/finance/ocr", { method: "POST" }),
    getCashflow: () => request("/finance/cashflow"),
    getKPIs: () => request("/finance/kpis")
  },

  // HR
  hr: {
    getPersonnel: () => request("/hr/personnel"),
    onboard: (name, role, dept) => request("/hr/personnel", {
      method: "POST",
      body: JSON.stringify({ name, role, dept })
    }),
    getPerformance: () => request("/hr/performance"),
    getKPIs: () => request("/hr/kpis")
  },

  // System
  system: {
    getHealth: () => request("/system/health"),
    getAudits: () => request("/system/audits"),
    createAudit: (msg, type) => request("/system/audits", {
      method: "POST",
      body: JSON.stringify({ msg, type })
    }),
    getNotifications: () => request("/system/notifications"),
    markRead: () => request("/system/notifications/read", { method: "POST" }),
    getActivities: () => request("/system/activity"),
    getCalendar: () => request("/system/calendar"),
    addCalendar: (desc, type) => request("/system/calendar", {
      method: "POST",
      body: JSON.stringify({ desc, type })
    })
  }
};
export default api;
