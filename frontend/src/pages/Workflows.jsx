import React from "react";
import { useApp } from "../context/AppContext";
import { ShieldCheck, ShieldX } from "lucide-react";

export const Workflows = () => {
  const { workflows, resolveWorkflow } = useApp();

  const pendingList = workflows.filter(w => w.status === "PENDING");
  const approvedCount = workflows.filter(w => w.status === "APPROVED").length + 142; // Pre-populated baseline + updates

  return (
    <div className="space-y-6 block view-transition fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-display font-bold text-xl text-[var(--text-primary)]">Workflow Approval Tracker</h2>
          <p className="text-xs text-[var(--text-muted)]">Manage expense approvals, procurement nodes, and organizational leave.</p>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 px-3 py-1.5 rounded-xl text-xs font-mono text-blue-400">
          AI SMART ROUTING: ACTIVE
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel p-4 rounded-2xl">
          <span className="text-xs block text-[var(--text-muted)]">Pending Authorization</span>
          <div className="text-3xl font-display font-bold mt-1 text-[var(--text-primary)]">
            {pendingList.length}
          </div>
        </div>
        <div className="glass-panel p-4 rounded-2xl">
          <span className="text-xs block text-[var(--text-muted)]">AI Auto-Processed</span>
          <div className="text-3xl font-display font-bold mt-1 text-emerald-400">
            {approvedCount}
          </div>
        </div>
        <div className="glass-panel p-4 rounded-2xl">
          <span className="text-xs block text-[var(--text-muted)]">Escalation Rate</span>
          <div className="text-3xl font-display font-bold mt-1 text-cyan-400">0.00%</div>
        </div>
      </div>

      {/* Workflow pipeline visual */}
      <div className="glass-panel p-5 rounded-2xl">
        <h3 className="font-display font-semibold text-sm mb-4 text-[var(--text-primary)]">Approval Pipeline Stages</h3>
        <div className="flex items-center gap-0 overflow-x-auto pb-2">
          <div className="flex-1 min-w-[100px] text-center">
            <div className="h-2 rounded-l-full bg-blue-500"></div>
            <div className="text-[10px] mt-1.5 font-semibold text-blue-400 font-display">SUBMITTED</div>
            <div className="text-xs font-mono mt-0.5 text-[var(--text-primary)]">{pendingList.length}</div>
          </div>
          <div className="flex-1 min-w-[100px] text-center">
            <div className="h-2 bg-purple-500"></div>
            <div className="text-[10px] mt-1.5 font-semibold text-purple-400 font-display">REVIEWING</div>
            <div className="text-xs font-mono mt-0.5 text-[var(--text-primary)]">7</div>
          </div>
          <div className="flex-1 min-w-[100px] text-center">
            <div className="h-2 bg-amber-500"></div>
            <div className="text-[10px] mt-1.5 font-semibold text-amber-400 font-display">ESCALATED</div>
            <div className="text-xs font-mono mt-0.5 text-[var(--text-primary)]">1</div>
          </div>
          <div className="flex-1 min-w-[100px] text-center">
            <div className="h-2 rounded-r-full bg-emerald-500"></div>
            <div className="text-[10px] mt-1.5 font-semibold text-emerald-400 font-display">APPROVED</div>
            <div className="text-xs font-mono mt-0.5 text-[var(--text-primary)]">{approvedCount}</div>
          </div>
        </div>
      </div>

      {/* Pending approvals table */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: "var(--border-primary)" }}>
          <span className="text-xs font-bold uppercase tracking-wider font-mono text-[var(--text-secondary)]">
            Live Pending Queue
          </span>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse data-table">
            <thead>
              <tr className="border-b text-[10px] uppercase tracking-wider font-mono" style={{ borderColor: "var(--border-primary)" }}>
                <th className="p-4">Workflow ID</th>
                <th className="p-4">Originating Node</th>
                <th className="p-4">Classification</th>
                <th className="p-4">Value</th>
                <th className="p-4">AI Risk</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y text-xs" style={{ borderColor: "var(--border-primary)" }}>
              {pendingList.length > 0 ? (
                pendingList.map((item) => (
                  <tr key={item.id} className="border-b transition-all" style={{ borderColor: "var(--border-primary)" }}>
                    <td className="p-4 font-mono text-cyan-500 font-bold">{item.id}</td>
                    <td className="p-4 font-medium text-[var(--text-primary)]">{item.node}</td>
                    <td className="p-4 text-[var(--text-secondary)]">{item.class}</td>
                    <td className="p-4 font-mono font-bold text-[var(--text-primary)]">{item.value}</td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-purple-500/10 border border-purple-500/30 text-purple-400 font-mono">
                        {item.risk}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex justify-end gap-1.5">
                        <button 
                          onClick={() => resolveWorkflow(item.id, "DENIED")} 
                          className="p-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all cursor-pointer" 
                          title="Deny"
                        >
                          <ShieldX className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={() => resolveWorkflow(item.id, "APPROVED")} 
                          className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 transition-all cursor-pointer" 
                          title="Approve"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-xs text-[var(--text-muted)]">
                    No pending items in queue. System operations stabilized.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Workflows;
