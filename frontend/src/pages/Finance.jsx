import React, { useState, useEffect, useRef } from "react";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import Chart from "chart.js/auto";
import { UploadCloud, Download, Sheet, FileText, Database } from "lucide-react";

export const Finance = () => {
  const { theme } = useAuth();
  const { invoices, executeOCRScan, addToast, cashflow } = useApp();

  // OCR upload simulation state
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrUploading, setOcrUploading] = useState(false);
  const [ocrStatus, setOcrStatus] = useState("Parsing document...");

  // Chart ref
  const barCanvasRef = useRef(null);
  const barChartInst = useRef(null);

  useEffect(() => {
    const isDark = theme === "dark";
    const gridColor = isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.05)";
    const tickColor = isDark ? "#94a3b8" : "#64748b";

    if (barCanvasRef.current) {
      if (barChartInst.current) barChartInst.current.destroy();

      barChartInst.current = new Chart(barCanvasRef.current, {
        type: "bar",
        data: {
          labels: cashflow?.labels?.length > 0 ? cashflow.labels : ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
          datasets: [
            {
              label: "Inflow",
              data: cashflow?.inflow?.length > 0 ? cashflow.inflow : [320000, 410000, 290000, 520000, 480000, 610000],
              backgroundColor: "rgba(6,182,212,0.7)",
              borderRadius: 6
            },
            {
              label: "Outflow",
              data: cashflow?.outflow?.length > 0 ? cashflow.outflow : [210000, 280000, 190000, 340000, 310000, 390000],
              backgroundColor: "rgba(168,85,247,0.7)",
              borderRadius: 6
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { labels: { color: tickColor, font: { size: 10 } } }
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
                callback: (v) => `$${(v / 1000).toFixed(0)}K`
              }
            }
          }
        }
      });
    }

    return () => {
      if (barChartInst.current) barChartInst.current.destroy();
    };
  }, [theme, cashflow]);

  // Simulated OCR Ingest loading sequence
  const startOCRSimulation = () => {
    if (ocrUploading) return;
    setOcrUploading(true);
    setOcrProgress(0);
    setOcrStatus("Parsing document...");

    let val = 0;
    const interval = setInterval(() => {
      val += Math.floor(Math.random() * 8) + 4;
      if (val >= 40 && val < 75) setOcrStatus("Extracting fields...");
      if (val >= 75) setOcrStatus("Validating amounts...");

      if (val >= 100) {
        clearInterval(interval);
        setOcrProgress(100);
        setTimeout(async () => {
          await executeOCRScan();
          setOcrUploading(false);
          setOcrProgress(0);
        }, 500);
      } else {
        setOcrProgress(val);
      }
    }, 120);
  };

  const triggerExport = (fmt) => {
    addToast(`Preparing ${fmt.toUpperCase()} export...`, "info");
    setTimeout(() => {
      const csvContent = "data:text/csv;charset=utf-8," 
        + encodeURIComponent(
          ["ID,Vendor,Amount,Date,Status", 
           ...invoices.map(i => `${i.id},${i.vendor},${i.amount},${i.date},${i.status}`)
          ].join("\n")
        );
      const link = document.createElement("a");
      link.setAttribute("href", csvContent);
      link.setAttribute("download", `ledger_export_${Date.now()}.${fmt}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      addToast(`${fmt.toUpperCase()} file downloaded.`, "success");
    }, 1000);
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "PAID": return "bg-emerald-500/15 border border-emerald-500/30 text-emerald-400";
      case "ANOMALY": return "bg-red-500/15 border border-red-500/30 text-red-400";
      default: return "bg-amber-500/15 border border-amber-500/30 text-amber-400";
    }
  };

  return (
    <div className="space-y-6 block view-transition fade-in">
      <div>
        <h2 className="font-display font-bold text-xl text-[var(--text-primary)]">Financial Matrix & Ledger Engine</h2>
        <p className="text-xs text-[var(--text-muted)]">Invoice processing, vendor accounts, and ledger anomaly detection.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ingest scanner card */}
        <div className="glass-panel p-5 rounded-2xl flex flex-col space-y-4 justify-between">
          <div>
            <h3 className="font-display font-semibold text-sm text-[var(--text-primary)]">Neural OCR Document Ingestion</h3>
            <p className="text-[11px] text-[var(--text-muted)]">Click to simulate invoice scanning & processing</p>
          </div>

          <button 
            onClick={startOCRSimulation}
            disabled={ocrUploading}
            className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all group w-full ${
              ocrUploading ? "pointer-events-none opacity-40" : "border-slate-800 hover:border-blue-500/50"
            }`}
            style={{ background: "transparent" }}
          >
            <div className="flex flex-col items-center gap-2">
              <div 
                className="p-3 rounded-xl transition-colors group-hover:text-cyan-400"
                style={{ background: "var(--bg-secondary)", color: "var(--text-muted)" }}
              >
                <UploadCloud className="w-6 h-6 animate-bounce" />
              </div>
              <span className="text-xs font-medium block text-[var(--text-primary)]">Drop or click to scan invoice</span>
              <p className="text-[10px] text-[var(--text-muted)]">PDF, PNG — up to 25MB</p>
            </div>
          </button>

          {ocrUploading && (
            <div className="space-y-2">
              <div className="flex justify-between text-[11px] font-mono">
                <span className="text-[var(--text-secondary)]">{ocrStatus}</span>
                <span className="text-cyan-400">{ocrProgress}%</span>
              </div>
              <div className="health-bar">
                <div 
                  className="health-bar-fill bg-gradient-to-r from-cyan-500 to-blue-500" 
                  style={{ width: `${ocrProgress}%` }}
                ></div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2 text-[10px]">
            <div 
              className="p-2 rounded-xl text-center border" 
              style={{ background: "var(--bg-secondary)", borderColor: "var(--border-primary)" }}
            >
              <span className="block text-lg font-bold font-mono text-cyan-400">
                {invoices.length + 20}
              </span>
              <span className="text-[var(--text-muted)]">Processed Today</span>
            </div>
            <div 
              className="p-2 rounded-xl text-center border" 
              style={{ background: "var(--bg-secondary)", borderColor: "var(--border-primary)" }}
            >
              <span className="block text-lg font-bold font-mono text-emerald-400">
                ${((invoices.reduce((acc, inv) => acc + parseFloat(inv.amount.replace(/[^0-9.]/g, '')), 0) + 1600000) / 1e6).toFixed(1)}M
              </span>
              <span className="text-[var(--text-muted)]">Total Value</span>
            </div>
            <div 
              className="p-2 rounded-xl text-center border" 
              style={{ background: "var(--bg-secondary)", borderColor: "var(--border-primary)" }}
            >
              <span className="block text-lg font-bold font-mono text-amber-400">
                {invoices.filter(i => i.status === "ANOMALY").length}
              </span>
              <span className="text-[var(--text-muted)]">Anomalies</span>
            </div>
          </div>
        </div>

        {/* Invoices Ledger list */}
        <div className="lg:col-span-2 glass-panel p-5 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display font-semibold text-sm text-[var(--text-primary)]">Invoice Ledger Matrix</h3>
              <p className="text-[11px] text-[var(--text-muted)]">Processed invoices and vendor transactions</p>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => triggerExport("xlsx")} 
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs cursor-pointer border text-[var(--text-secondary)] hover:text-white"
                style={{ background: "var(--bg-secondary)", borderColor: "var(--border-primary)" }}
              >
                <Sheet className="w-3.5 h-3.5 text-emerald-400" />
                Excel
              </button>
              <button 
                onClick={() => triggerExport("csv")} 
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs cursor-pointer border text-[var(--text-secondary)] hover:text-white"
                style={{ background: "var(--bg-secondary)", borderColor: "var(--border-primary)" }}
              >
                <Database className="w-3.5 h-3.5 text-cyan-400" />
                CSV
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-white/5">
            <table className="w-full text-left text-xs data-table">
              <thead>
                <tr className="border-b text-[10px] uppercase font-mono tracking-wider" style={{ borderColor: "var(--border-primary)" }}>
                  <th className="p-3">Invoice ID</th>
                  <th className="p-3">Vendor</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "var(--border-primary)" }}>
                {invoices.map((inv) => (
                  <tr key={inv.id} className="border-b transition-all hover:opacity-90" style={{ borderColor: "var(--border-primary)" }}>
                    <td className="p-3 font-mono text-cyan-500 font-bold">{inv.id}</td>
                    <td className="p-3 font-medium text-[var(--text-primary)]">{inv.vendor}</td>
                    <td className="p-3 font-mono font-bold text-[var(--text-primary)]">{inv.amount}</td>
                    <td className="p-3 text-[var(--text-secondary)]">{inv.date}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold ${getStatusStyle(inv.status)}`}>
                        {inv.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Cashflow Chart */}
      <div className="glass-panel p-5 rounded-2xl space-y-4">
        <h3 className="font-display font-semibold text-sm text-[var(--text-primary)]">Monthly Cash Flow Analysis</h3>
        <div className="h-56 relative">
          <canvas ref={barCanvasRef}></canvas>
        </div>
      </div>
    </div>
  );
};

export default Finance;
