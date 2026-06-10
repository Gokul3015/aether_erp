import React, { useState, useEffect, useRef } from "react";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import Chart from "chart.js/auto";
import { Search, Download } from "lucide-react";

export const HR = () => {
  const { theme } = useAuth();
  const { personnel, addToast, hrPerformance, hrKPIs } = useApp();

  const [search, setSearch] = useState("");
  
  // Radar chart reference
  const radarCanvasRef = useRef(null);
  const radarChartInst = useRef(null);

  useEffect(() => {
    const isDark = theme === "dark";
    const gridColor = isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.05)";
    const tickColor = isDark ? "#94a3b8" : "#64748b";

    if (radarCanvasRef.current) {
      if (radarChartInst.current) radarChartInst.current.destroy();

      radarChartInst.current = new Chart(radarCanvasRef.current, {
        type: "radar",
        data: {
          labels: hrPerformance?.labels?.length > 0 ? hrPerformance.labels : ["Productivity", "Attendance", "Teamwork", "Skills", "Initiative"],
          datasets: [
            {
              label: "Team Average",
              data: hrPerformance?.averages?.length > 0 ? hrPerformance.averages : [96, 94, 88, 91, 85],
              borderColor: "#3b82f6",
              backgroundColor: "rgba(59, 130, 246, 0.15)",
              pointBackgroundColor: "#3b82f6",
              pointRadius: 3
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            r: {
              grid: { color: gridColor },
              angleLines: { color: gridColor },
              ticks: { 
                color: tickColor, 
                font: { size: 9 }, 
                backdropColor: "transparent",
                showLabelBackdrop: false
              },
              pointLabels: { color: tickColor, font: { size: 9 } }
            }
          }
        }
      });
    }

    return () => {
      if (radarChartInst.current) radarChartInst.current.destroy();
    };
  }, [theme, hrPerformance]);

  // Search filter
  const filteredPersonnel = personnel.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.role.toLowerCase().includes(search.toLowerCase()) ||
    p.dept.toLowerCase().includes(search.toLowerCase())
  );

  const triggerExport = () => {
    addToast("Preparing personnel export...", "info");
    setTimeout(() => {
      const csvContent = "data:text/csv;charset=utf-8," 
        + encodeURIComponent(
          ["Name,Role,Department,Status,Productivity", 
           ...personnel.map(p => `${p.name},${p.role},${p.dept},${p.status},${p.prod}`)
          ].join("\n")
        );
      const link = document.createElement("a");
      link.setAttribute("href", csvContent);
      link.setAttribute("download", `personnel_export_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      addToast("CSV file downloaded.", "success");
    }, 1000);
  };

  return (
    <div className="space-y-6 block view-transition fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-display font-bold text-xl text-[var(--text-primary)]">Human Capital Interface</h2>
          <p className="text-xs text-[var(--text-muted)]">Personnel management, productivity tracking, and team analytics.</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--text-muted)]" />
            <input 
              type="text" 
              placeholder="Search personnel..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="glass-input pl-8 pr-3 py-2 rounded-xl text-xs border border-white/10"
            />
          </div>
          <button 
            onClick={triggerExport} 
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs cursor-pointer border text-[var(--text-secondary)] hover:text-white"
            style={{ background: "var(--bg-secondary)", borderColor: "var(--border-primary)" }}
          >
            <Download className="w-3.5 h-3.5" />
            Export
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="glass-panel p-4 rounded-2xl text-center">
          <div className="text-2xl font-bold font-display text-blue-400">
            {hrKPIs.totalEmployees || personnel.length}
          </div>
          <div className="text-[11px] mt-1 text-[var(--text-muted)]">Total Employees</div>
        </div>
        <div className="glass-panel p-4 rounded-2xl text-center">
          <div className="text-2xl font-bold font-display text-emerald-400">
            {hrKPIs.averageProductivity || "96.2%"}
          </div>
          <div className="text-[11px] mt-1 text-[var(--text-muted)]">Avg Productivity</div>
        </div>
        <div className="glass-panel p-4 rounded-2xl text-center">
          <div className="text-2xl font-bold font-display text-purple-400">
            {hrKPIs.onLeaveToday || 14}
          </div>
          <div className="text-[11px] mt-1 text-[var(--text-muted)]">On Leave Today</div>
        </div>
        <div className="glass-panel p-4 rounded-2xl text-center">
          <div className="text-2xl font-bold font-display text-amber-400">
            {hrKPIs.retentionRate || "98.4%"}
          </div>
          <div className="text-[11px] mt-1 text-[var(--text-muted)]">Retention Rate</div>
        </div>
      </div>

      {/* Analytics row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-panel p-5 rounded-2xl space-y-3">
          <h3 className="font-display font-semibold text-sm text-[var(--text-primary)]">Performance Distribution</h3>
          <div className="h-48 relative">
            <canvas ref={radarCanvasRef}></canvas>
          </div>
        </div>

        <div className="lg:col-span-2 glass-panel p-5 rounded-2xl space-y-3 flex flex-col justify-between">
          <h3 className="font-display font-semibold text-sm text-[var(--text-primary)]">Personnel Registry</h3>
          
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {filteredPersonnel.length > 0 ? (
              filteredPersonnel.map((p, idx) => (
                <div 
                  key={idx} 
                  className="p-3 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs transition-all hover:scale-[1.005] border"
                  style={{ background: "var(--bg-secondary)", borderColor: "var(--border-primary)" }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center font-bold text-white text-xs">
                      {p.name.substring(0, 2)}
                    </div>
                    <div>
                      <span className="font-semibold block text-[var(--text-primary)]">{p.name}</span>
                      <span className="text-[10px] block text-[var(--text-muted)]">
                        {p.role} // <b className="text-purple-400">{p.dept}</b>
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-[10px] block uppercase text-[var(--text-muted)]">Productivity</span>
                      <span className="font-mono font-bold text-emerald-400">{p.prod}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-lg text-[10px] bg-blue-500/10 border border-blue-500/30 text-blue-400 font-mono">
                      {p.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-4 text-center text-xs text-[var(--text-muted)]">
                No matching personnel database records.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HR;
