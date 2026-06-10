import React, { createContext, useState, useEffect, useContext } from "react";
import api from "../services/api";
import { useAuth } from "./AuthContext";

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const { currentUser, currentRole } = useAuth();
  
  // App data lists
  const [workflows, setWorkflows] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [personnel, setPersonnel] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [activities, setActivities] = useState([]);
  const [calendarEvents, setCalendarEvents] = useState([]);
  const [audits, setAudits] = useState([]);
  const [cashflow, setCashflow] = useState({ labels: [], inflow: [], outflow: [] });
  const [hrPerformance, setHrPerformance] = useState({ labels: [], averages: [] });
  const [hrKPIs, setHrKPIs] = useState({
    totalEmployees: 0,
    averageProductivity: "0%",
    onLeaveToday: 0,
    retentionRate: "0%"
  });
  
  // Real-time metrics
  const [systemHealth, setSystemHealth] = useState({
    cpuLoad: 34,
    memAllocation: 68,
    apiLatency: 12,
    uptime: "99.97%",
    budgetSafeMargin: "81.4%"
  });

  const [financeKPIs, setFinanceKPIs] = useState({
    grossRevenue: 14892400,
    operationalCost: 4100000,
    headcount: 1482,
    optimization: 85
  });

  const [toasts, setToasts] = useState([]);

  // Toast dispatch
  const addToast = (msg, type = "info") => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, msg, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // Fetch initial datasets
  const loadInitialData = async () => {
    if (!currentUser) return;
    try {
      const [wfs, invs, pers, notifs, acts, cals, auds, health, kpis, cf, hrPerf, hrKpi] = await Promise.all([
        api.workflows.getAll(),
        api.finance.getInvoices(),
        api.hr.getPersonnel(),
        api.system.getNotifications(),
        api.system.getActivities(),
        api.system.getCalendar(),
        api.system.getAudits(),
        api.system.getHealth(),
        api.finance.getKPIs(),
        api.finance.getCashflow(),
        api.hr.getPerformance(),
        api.hr.getKPIs()
      ]);

      setWorkflows(wfs.workflows || []);
      setInvoices(invs.invoices || []);
      setPersonnel(pers.personnel || []);
      setNotifications(notifs.notifications || []);
      setActivities(acts.activities || []);
      setCalendarEvents(cals.events || []);
      setAudits(auds.audits || []);
      setSystemHealth(health.data);
      setFinanceKPIs(kpis.data);
      setCashflow(cf.data || { labels: [], inflow: [], outflow: [] });
      setHrPerformance(hrPerf.data || { labels: [], averages: [] });
      setHrKPIs(hrKpi.data || { totalEmployees: 0, averageProductivity: "0%", onLeaveToday: 0, retentionRate: "0%" });
    } catch (err) {
      console.error("Error loading ERP datasets:", err);
      addToast("Failed to initialize system parameters", "error");
    }
  };

  useEffect(() => {
    loadInitialData();
  }, [currentUser]);

  // Periodic Telemetry and Alert updates
  useEffect(() => {
    if (!currentUser) return;

    const healthInterval = setInterval(async () => {
      try {
        const response = await api.system.getHealth();
        if (response.success) {
          setSystemHealth(response.data);
        }
      } catch (err) {
        console.warn("Telemetry polling failed");
      }
    }, 4000);

    const kpiInterval = setInterval(async () => {
      try {
        const response = await api.finance.getKPIs();
        if (response.success) {
          // Add standard KPI variance
          const base = response.data.grossRevenue + Math.floor(Math.random() * 50000) - 25000;
          setFinanceKPIs(prev => ({
            ...prev,
            grossRevenue: base,
            headcount: response.data.headcount + Math.floor(Math.random() * 3) - 1
          }));
        }
      } catch (err) {
        console.warn("KPI update failed");
      }
    }, 8000);

    return () => {
      clearInterval(healthInterval);
      clearInterval(kpiInterval);
    };
  }, [currentUser]);

  // Synchronize dynamic elements on data mutations
  const syncDataState = async () => {
    try {
      const [wfs, invs, notifs, acts, auds] = await Promise.all([
        api.workflows.getAll(),
        api.finance.getInvoices(),
        api.system.getNotifications(),
        api.system.getActivities(),
        api.system.getAudits()
      ]);
      setWorkflows(wfs.workflows);
      setInvoices(invs.invoices);
      setNotifications(notifs.notifications);
      setActivities(acts.activities);
      setAudits(auds.audits);
    } catch (err) {
      console.warn("Sync failed");
    }
  };

  // Actions
  const submitWorkflowRequest = async (type, value, description) => {
    try {
      const response = await api.workflows.create(type, value, description, currentRole);
      if (response.success) {
        addToast(`Request ${response.workflow.id} dispatched for approval.`, "success");
        await syncDataState();
        return { success: true };
      }
    } catch (err) {
      addToast(err.message, "error");
      return { success: false, error: err.message };
    }
  };

  const resolveWorkflow = async (id, action) => {
    try {
      const response = await api.workflows.processAction(id, action, currentRole);
      if (response.success) {
        addToast(`Workflow [${id}]: ${action}`, action === "APPROVED" ? "success" : "error");
        await syncDataState();
        return { success: true };
      }
    } catch (err) {
      addToast(err.message, "error");
      return { success: false, error: err.message };
    }
  };

  const executeOCRScan = async () => {
    try {
      const response = await api.finance.simulateOCR();
      if (response.success) {
        addToast(`Invoice ${response.invoice.id} processed via OCR. Added to ledger.`, "success");
        await syncDataState();
        return { success: true };
      }
    } catch (err) {
      addToast(err.message, "error");
      return { success: false, error: err.message };
    }
  };

  const clearNotifications = async () => {
    try {
      const response = await api.system.markRead();
      if (response.success) {
        addToast("All notifications marked as read.", "info");
        setNotifications(response.notifications);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const addCalendarTask = async (desc, type = "Custom") => {
    try {
      const response = await api.system.addCalendar(desc, type);
      if (response.success) {
        addToast("Event added to schedule.", "success");
        setCalendarEvents(prev => [response.event, ...prev]);
        return { success: true };
      }
    } catch (err) {
      addToast(err.message, "error");
      return { success: false };
    }
  };

  const pushCustomAudit = async (msg, type = "sys") => {
    try {
      const response = await api.system.createAudit(msg, type);
      if (response.success) {
        setAudits(prev => [response.audit, ...prev]);
      }
    } catch (err) {
      console.warn("Audit log creation failed");
    }
  };

  return (
    <AppContext.Provider value={{
      workflows,
      invoices,
      personnel,
      notifications,
      activities,
      calendarEvents,
      audits,
      systemHealth,
      financeKPIs,
      cashflow,
      hrPerformance,
      hrKPIs,
      toasts,
      addToast,
      submitWorkflowRequest,
      resolveWorkflow,
      executeOCRScan,
      clearNotifications,
      addCalendarTask,
      pushCustomAudit,
      refreshData: loadInitialData
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
