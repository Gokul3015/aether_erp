import React, { useEffect, useRef, useState } from "react";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import Chart from "chart.js/auto";
import { 
  Activity, TrendingUp, TrendingDown, Users, UserCheck, 
  BrainCircuit, RefreshCw, BarChart3, CreditCard, Landmark, 
  ShieldAlert, Calendar, Plus, ChevronRight 
} from "lucide-react";

export const Dashboard = ({ onNavigate }) => {
  const { prefs, theme } = useAuth();
  const { 
    financeKPIs, 
    audits, 
    activities, 
    calendarEvents, 
    addCalendarTask, 
    pushCustomAudit,
    workflows,
    cashflow,
    personnel
  } = useApp();

  // Compute dynamic department percentages
  const deptCounts = personnel.reduce((acc, p) => {
    acc[p.dept] = (acc[p.dept] || 0) + 1;
    return acc;
  }, {});
  const totalPers = personnel.length || 1;
  const engPct = Math.round(((deptCounts["Engineering"] || 0) / totalPers) * 100);
  const finPct = Math.round(((deptCounts["Finance"] || 0) / totalPers) * 100);
  const hrPct = Math.round(((deptCounts["HR"] || 0) / totalPers) * 100);
  const opsPct = 100 - engPct - finPct - hrPct;

  const [calText, setCalText] = useState("");
  
  // Charts references
  const lineCanvasRef = useRef(null);
  const doughnutCanvasRef = useRef(null);
  const lineChartInst = useRef(null);
  const doughnutChartInst = useRef(null);

  // Rebuild charts on mount / theme change / data change
  useEffect(() => {
    const isDark = theme === "dark";
    const gridColor = isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.05)";
    const tickColor = isDark ? "#94a3b8" : "#64748b";

    // Macro Financial Line Chart
    if (lineCanvasRef.current) {
      if (lineChartInst.current) lineChartInst.current.destroy();

      lineChartInst.current = new Chart(lineCanvasRef.current, {
        type: "line",
        data: {
          labels: cashflow?.labels?.length > 0 ? cashflow.labels : ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
          datasets: [
            { 
              label: "Revenue", 
              data: cashflow?.inflow?.length > 0 ? cashflow.inflow.map(v => v * 10) : [1.2e6, 1.9e6, 3.2e6, 5.1e6, 4.1e6, 6.8e6], 
              borderColor: "#06b6d4", 
              backgroundColor: "rgba(6,182,212,0.06)", 
              tension: 0.45, 
              fill: true, 
              pointBackgroundColor: "#06b6d4", 
              pointRadius: 3 
            },
            { 
              label: "Expenses", 
              data: cashflow?.outflow?.length > 0 ? cashflow.outflow.map(v => v * 10) : [0.9e6, 1.4e6, 2.1e6, 2.9e6, 2.3e6, 3.1e6], 
              borderColor: "#a855f7", 
              backgroundColor: "rgba(168,85,247,0.06)", 
              tension: 0.45, 
              fill: true, 
              pointBackgroundColor: "#a855f7", 
              pointRadius: 3 
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { intersect: false, mode: "index" },
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (ctx) => `${ctx.dataset.label}: $${(ctx.raw / 1e6).toFixed(2)}M`
              }
            }
          },
          scales: {
            x: {
              grid: { color: gridColor },
              ticks: { color: tickColor, font: { size: 10 } }
            },
            y: {
              grid: { color: gridColor },
              ticks: { 
                color: tickColor, 
                font: { size: 10 },
                callback: (v) => `$${(v / 1e6).toFixed(1)}M`
              }
            }
          }
        }
      });
    }

    // Dept. Distribution doughnut Chart
    if (doughnutCanvasRef.current) {
      if (doughnutChartInst.current) doughnutChartInst.current.destroy();

      doughnutChartInst.current = new Chart(doughnutCanvasRef.current, {
        type: "doughnut",
        data: {
          labels: ["Engineering", "Finance", "HR", "Operations"],
          datasets: [{
            data: [engPct, finPct, hrPct, opsPct],
            backgroundColor: ["#3b82f6", "#a855f7", "#06b6d4", "#10b981"],
            borderWidth: 0,
            hoverOffset: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          cutout: "68%"
        }
      });
    }

    return () => {
      if (lineChartInst.current) lineChartInst.current.destroy();
      if (doughnutChartInst.current) doughnutChartInst.current.destroy();
    };
  }, [theme, personnel, cashflow]);

  // Handle Dynamic KPI updates and triggers
  const handleCalendarAddSubmit = (e) => {
    e.preventDefault();
    if (!calText.trim()) return;
    addCalendarTask(calText, "Strategy");
    setCalText("");
  };

  const refreshChartsData = () => {
    if (lineChartInst.current) {
      const generateData = () => Array.from({ length: 6 }, () => Math.floor(Math.random() * 6e6) + 1e6);
      lineChartInst.current.data.datasets[0].data = generateData();
      lineChartInst.current.data.datasets[1].data = generateData().map(v => v * 0.55);
      lineChartInst.current.update();
      pushCustomAudit("Chart data refreshed with latest telemetry.", "sys");
    }
  };

  const pendingWfs = workflows.filter(w => w.status === "PENDING").length;

  return (
    <div className="space-y-6 block view-transition fade-in">
      {/* Anomaly Alert */}
      <div 
        id="anomaly-alert" 
        className="rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 relative overflow-hidden" 
        style={{ background: "rgba(127,29,29,0.2)", border: "1px solid rgba(239,68,68,0.3)" }}
      >
        <div className="absolute inset-y-0 left-0 w-1 bg-red-500"></div>
        <div className="flex items-center gap-3 pl-2">
          <div className="p-2 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 shrink-0">
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="text-xs font-bold text-red-400 uppercase tracking-wider font-display">
              System Cognitive Anomaly Intercepted
            </div>
            <p className="text-xs mt-0.5 text-[var(--text-secondary)]">
              Invoice #INV-2026-892 detected matching duplicate heuristic variance profile in Corporate Zone 4.
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 shrink-0">
          <button 
            onClick={() => document.getElementById("anomaly-alert").remove()} 
            className="px-3 py-1.5 border text-xs rounded-lg transition-all cursor-pointer border-white/10 text-[var(--text-secondary)] hover:text-white"
          >
            Dismiss
          </button>
          <button 
            onClick={() => onNavigate("finance")} 
            className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white text-xs rounded-lg font-semibold shadow transition-all cursor-pointer border-none"
          >
            Investigate
          </button>
        </div>
      </div>

      {/* AI Insights Widget */}
      {prefs.aiInsights && (
        <div 
          className="glass-panel p-4 rounded-2xl border-l-4 border-blue-500 flex flex-col gap-3"
          style={{ borderColor: "#3b82f6" }}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 shrink-0">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-sm text-[var(--text-primary)]">AI-Powered Insights</h3>
              <p className="text-[11px] text-[var(--text-muted)]">Updated 2 minutes ago · Confidence: 94.1%</p>
            </div>
            <button 
              onClick={refreshChartsData}
              className="ml-auto p-1.5 rounded-lg cursor-pointer text-[var(--text-muted)] hover:text-white"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div 
              className="p-3 rounded-xl text-xs space-y-1 border" 
              style={{ background: "var(--bg-secondary)", borderColor: "var(--border-primary)" }}
            >
              <div className="flex items-center gap-1.5 text-amber-400 font-semibold">
                <TrendingUp className="w-3.5 h-3.5" /> Revenue Pattern
              </div>
              <p className="text-[var(--text-secondary)]">Q3 projections show 18.4% growth trajectory based on current inflow velocity.</p>
            </div>
            <div 
              className="p-3 rounded-xl text-xs space-y-1 border" 
              style={{ background: "var(--bg-secondary)", borderColor: "var(--border-primary)" }}
            >
              <div className="flex items-center gap-1.5 text-red-400 font-semibold">
                <ShieldAlert className="w-3.5 h-3.5" /> Risk Alert
              </div>
              <p className="text-[var(--text-secondary)]">3 pending invoices exceed 45-day threshold. Cash flow pressure detected in Zone 2.</p>
            </div>
            <div 
              className="p-3 rounded-xl text-xs space-y-1 border" 
              style={{ background: "var(--bg-secondary)", borderColor: "var(--border-primary)" }}
            >
              <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                <Users className="w-3.5 h-3.5" /> HR Insight
              </div>
              <p className="text-[var(--text-secondary)]">Team productivity index at 96.2% this week — 4.1 points above baseline average.</p>
            </div>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-4 rounded-2xl flex items-center justify-between group hover:border-blue-500/40 transition-all duration-300 cursor-default">
          <div className="space-y-1">
            <span className="text-xs font-medium text-[var(--text-muted)]">Gross Revenue</span>
            <div className="text-xl md:text-2xl font-bold font-display kpi-animate text-[var(--text-primary)]">
              ${(financeKPIs.grossRevenue / 1e6).toFixed(2)}M
            </div>
            <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" /> +12.4% QoQ
            </span>
          </div>
          <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400 group-hover:scale-110 transition-transform shrink-0">
            <BarChart3 className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-panel p-4 rounded-2xl flex items-center justify-between group hover:border-purple-500/40 transition-all duration-300 cursor-default">
          <div className="space-y-1">
            <span className="text-xs font-medium text-[var(--text-muted)]">Operational Cost</span>
            <div className="text-xl md:text-2xl font-bold font-display kpi-animate text-[var(--text-primary)]">
              ${(financeKPIs.operationalCost / 1e6).toFixed(2)}M
            </div>
            <span className="text-[10px] text-red-400 font-mono flex items-center gap-0.5">
              <TrendingDown className="w-3 h-3" /> +3.1% Creep
            </span>
          </div>
          <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 group-hover:scale-110 transition-transform shrink-0">
            <CreditCard className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-panel p-4 rounded-2xl flex items-center justify-between group hover:border-cyan-500/40 transition-all duration-300 cursor-default">
          <div className="space-y-1">
            <span className="text-xs font-medium text-[var(--text-muted)]">Active Headcount</span>
            <div className="text-xl md:text-2xl font-bold font-display kpi-animate text-[var(--text-primary)]">
              {financeKPIs.headcount.toLocaleString()}
            </div>
            <span className="text-[10px] text-cyan-500 font-mono flex items-center gap-0.5">
              <Users className="w-3 h-3" /> 98.4% Retention
            </span>
          </div>
          <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400 group-hover:scale-110 transition-transform shrink-0">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-panel p-4 rounded-2xl flex items-center gap-3 group cursor-default">
          <div className="relative flex items-center justify-center w-14 h-14 shrink-0">
            <svg className="w-full h-full" viewBox="0 0 64 64">
              <circle cx="32" cy="32" r="28" fill="transparent" stroke="currentColor" strokeWidth="4" className="text-slate-700" style={{ color: "var(--border-primary)" }}/>
              <circle cx="32" cy="32" r="28" fill="transparent" stroke="#6366f1" strokeWidth="4" className="progress-ring-circle" strokeDasharray="175.92" strokeDashoffset="26.38"/>
            </svg>
            <span className="absolute text-xs font-bold font-display text-[var(--text-primary)]">{financeKPIs.optimization}</span>
          </div>
          <div>
            <span className="text-xs font-medium block text-[var(--text-primary)]">AI Optimization</span>
            <p className="text-[10px] mt-0.5 text-[var(--text-muted)]">System at near-optimal thresholds.</p>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-panel p-5 rounded-2xl space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="font-display font-semibold text-sm text-[var(--text-primary)]">Enterprise Financial Trajectory</h3>
              <p className="text-[11px] text-[var(--text-muted)]">Comparative view of operational revenue vs expenditure</p>
            </div>
            <div className="flex gap-3 text-[10px]">
              <span className="flex items-center gap-1 text-[var(--text-secondary)]">
                <span className="w-2 h-2 rounded-full bg-cyan-500 block"></span>Revenue
              </span>
              <span className="flex items-center gap-1 text-[var(--text-secondary)]">
                <span className="w-2 h-2 rounded-full bg-purple-500 block"></span>Expenses
              </span>
              <button onClick={refreshChartsData} className="text-blue-400 hover:underline cursor-pointer">
                ↻ Update
              </button>
            </div>
          </div>
          <div className="w-full h-56 relative">
            <canvas ref={lineCanvasRef}></canvas>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="font-display font-semibold text-sm text-[var(--text-primary)]">Dept. Distribution</h3>
            <p className="text-[11px] text-[var(--text-muted)]">Budget allocation by business unit</p>
          </div>
          <div className="w-full h-40 relative">
            <canvas ref={doughnutCanvasRef}></canvas>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[10px]" id="pie-legend">
            <div className="flex items-center gap-1.5 text-[var(--text-secondary)]">
              <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0"></span>Engineering {engPct}%
            </div>
            <div className="flex items-center gap-1.5 text-[var(--text-secondary)]">
              <span className="w-2 h-2 rounded-full bg-purple-500 shrink-0"></span>Finance {finPct}%
            </div>
            <div className="flex items-center gap-1.5 text-[var(--text-secondary)]">
              <span className="w-2 h-2 rounded-full bg-cyan-500 shrink-0"></span>HR {hrPct}%
            </div>
            <div className="flex items-center gap-1.5 text-[var(--text-secondary)]">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>Ops {opsPct}%
            </div>
          </div>
        </div>
      </div>

      {/* Audit Logs and Calendar Events Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Core Audit Log */}
        <div className="glass-panel p-5 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display font-semibold text-sm text-[var(--text-primary)]">System Core Audit Logs</h3>
              <p className="text-[11px] text-[var(--text-muted)]">Real-time gateway transactions</p>
            </div>
            <span className="px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 text-blue-400 font-mono text-[9px]">
              LOGS STREAMING
            </span>
          </div>

          <div 
            id="audit-log-container" 
            className="h-52 overflow-y-auto space-y-2.5 pr-2 font-mono text-[10px]"
          >
            {audits.map((log, idx) => {
              const types = {
                sys: "text-cyan-500",
                alert: "text-red-400",
                sync: "text-purple-400"
              };
              return (
                <div key={idx} className="flex items-start gap-2 border-b border-white/5 pb-1.5">
                  <span className="shrink-0 text-[var(--text-muted)]">{log.time}</span>
                  <span className={`${types[log.type] || "text-cyan-500"} font-bold shrink-0`}>
                    [{log.type.toUpperCase()}]
                  </span>
                  <span className="text-[var(--text-secondary)]">{log.msg}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Schedule Calendar Nodes */}
        <div className="glass-panel p-5 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display font-semibold text-sm text-[var(--text-primary)]">Quantum Calendar & Actions</h3>
              <p className="text-[11px] text-[var(--text-muted)]">Operational events timeline</p>
            </div>
            
            <form onSubmit={handleCalendarAddSubmit} className="flex items-center gap-1">
              <input 
                type="text" 
                placeholder="Add task..." 
                value={calText}
                onChange={(e) => setCalText(e.target.value)}
                className="glass-input px-2.5 py-1 rounded-xl text-[10px] w-32 border border-white/10"
              />
              <button 
                type="submit" 
                className="p-1 bg-blue-600 hover:bg-blue-500 text-white rounded-lg cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>

          <div 
            id="calendar-nodes-container" 
            className="h-52 overflow-y-auto space-y-2 pr-2"
          >
            {calendarEvents.map((evt, idx) => (
              <div 
                key={evt.id || idx} 
                className="p-2.5 rounded-xl flex items-center justify-between border hover:scale-[1.01] transition-transform"
                style={{ background: "var(--bg-secondary)", borderColor: "var(--border-primary)" }}
              >
                <div className="flex items-center gap-3">
                  <div className="px-2 py-1 rounded text-center min-w-[50px] bg-cyan-500/10 border border-cyan-500/30">
                    <span className="block text-[9px] font-bold text-cyan-400 font-mono uppercase">
                      {evt.type}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs font-bold block text-[var(--text-primary)]">{evt.desc}</span>
                    <span className="text-[10px] block text-[var(--text-muted)]">Schedule Core Node</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Risk Mitigation Matrix */}
      {prefs.riskMatrix && (
        <div className="glass-panel p-5 rounded-2xl space-y-4">
          <div>
            <h3 className="font-display font-semibold text-sm text-[var(--text-primary)]">Risk Mitigation Matrix</h3>
            <p className="text-[11px] text-[var(--text-muted)]">Infrastructure vulnerability status</p>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            <div className="bg-red-500/15 border border-red-500/30 p-2.5 rounded-xl text-center hover:scale-105 transition-all cursor-default">
              <span className="block text-[10px] uppercase text-red-400 font-bold">Liquidity</span>
              <span className="text-xs font-mono font-bold text-[var(--text-primary)]">CRITICAL</span>
            </div>
            <div className="bg-amber-500/15 border border-amber-500/30 p-2.5 rounded-xl text-center hover:scale-105 transition-all cursor-default">
              <span className="block text-[10px] uppercase text-amber-400 font-bold">Compliance</span>
              <span className="text-xs font-mono font-bold text-[var(--text-primary)]">MEDIUM</span>
            </div>
            <div className="bg-emerald-500/15 border border-emerald-500/30 p-2.5 rounded-xl text-center hover:scale-105 transition-all cursor-default">
              <span className="block text-[10px] uppercase text-emerald-400 font-bold">Supply Chain</span>
              <span className="text-xs font-mono font-bold text-[var(--text-primary)]">STABLE</span>
            </div>
            <div className="bg-emerald-500/15 border border-emerald-500/30 p-2.5 rounded-xl text-center hover:scale-105 transition-all cursor-default">
              <span className="block text-[10px] uppercase text-emerald-400 font-bold">Sovereign</span>
              <span className="text-xs font-mono font-bold text-[var(--text-primary)]">SECURE</span>
            </div>
            <div className="bg-amber-500/15 border border-amber-500/30 p-2.5 rounded-xl text-center hover:scale-105 transition-all cursor-default">
              <span className="block text-[10px] uppercase text-amber-400 font-bold">Data Sec</span>
              <span className="text-xs font-mono font-bold text-[var(--text-primary)]">MONITOR</span>
            </div>
            <div className="bg-emerald-500/15 border border-emerald-500/30 p-2.5 rounded-xl text-center hover:scale-105 transition-all cursor-default">
              <span className="block text-[10px] uppercase text-emerald-400 font-bold">Retention</span>
              <span className="text-xs font-mono font-bold text-[var(--text-primary)]">OPTIMAL</span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Dashboard;
