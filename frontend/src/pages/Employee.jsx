import React, { useState } from "react";
import { useApp } from "../context/AppContext";

export const Employee = () => {
  const { workflows, submitWorkflowRequest, addToast } = useApp();

  const [reqType, setReqType] = useState("Leave Request");
  const [reqVal, setReqVal] = useState("");
  const [reqDesc, setReqDesc] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reqVal.trim() || !reqDesc.trim()) {
      addToast("Please fill all fields.", "error");
      return;
    }

    const success = await submitWorkflowRequest(reqType, reqVal, reqDesc);
    if (success) {
      setReqVal("");
      setReqDesc("");
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "APPROVED":
        return <span className="px-2 py-0.5 rounded-lg text-[10px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-bold font-mono">APPROVED</span>;
      case "DENIED":
        return <span className="px-2 py-0.5 rounded-lg text-[10px] bg-red-500/15 text-red-400 border border-red-500/30 font-bold font-mono">DENIED</span>;
      default:
        return <span className="px-2 py-0.5 rounded-lg text-[10px] bg-amber-500/15 text-amber-400 border border-amber-500/30 font-bold font-mono">PENDING</span>;
    }
  };

  return (
    <div className="space-y-6 block view-transition fade-in">
      <div>
        <h2 className="font-display font-bold text-xl text-[var(--text-primary)]">Personal Workstation</h2>
        <p className="text-xs text-[var(--text-muted)]">Submit requests, track your records, and manage your workspace.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Card */}
        <div className="glass-panel p-5 rounded-2xl space-y-4">
          <h3 className="font-display font-semibold text-sm text-[var(--text-primary)]">Submit Request</h3>
          
          <form onSubmit={handleSubmit} className="space-y-3 text-xs">
            <div>
              <label className="block mb-1.5 font-medium text-[var(--text-secondary)]">Request Type</label>
              <select 
                value={reqType}
                onChange={(e) => setReqType(e.target.value)}
                className="w-full glass-input px-3 py-2 rounded-xl border border-white/10"
              >
                <option>Leave Request</option>
                <option>Expense Reimbursement</option>
                <option>Equipment Request</option>
                <option>Training Request</option>
              </select>
            </div>
            
            <div>
              <label className="block mb-1.5 font-medium text-[var(--text-secondary)]">Value / Duration</label>
              <input 
                type="text" 
                placeholder="e.g. $450 or 3 days" 
                value={reqVal}
                onChange={(e) => setReqVal(e.target.value)}
                className="w-full glass-input px-3 py-2 rounded-xl border border-white/10"
              />
            </div>
            
            <div>
              <label className="block mb-1.5 font-medium text-[var(--text-secondary)]">Justification</label>
              <textarea 
                rows="3" 
                placeholder="Describe the request in detail..." 
                value={reqDesc}
                onChange={(e) => setReqDesc(e.target.value)}
                className="w-full glass-input p-2.5 rounded-xl resize-none border border-white/10"
              ></textarea>
            </div>
            
            <button 
              type="submit"
              className="w-full bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-semibold py-2.5 rounded-xl transition-all active:scale-95 font-display cursor-pointer border-none"
            >
              Submit Request
            </button>
          </form>
        </div>

        {/* List Card */}
        <div className="lg:col-span-2 glass-panel p-5 rounded-2xl space-y-3 flex flex-col justify-between">
          <h3 className="font-display font-semibold text-sm text-[var(--text-primary)]">My Request Tracker</h3>
          
          <div className="overflow-x-auto rounded-xl border border-white/5">
            <table className="w-full text-left text-xs data-table">
              <thead>
                <tr className="border-b text-[10px] uppercase font-mono tracking-wider" style={{ borderColor: "var(--border-primary)" }}>
                  <th className="p-3">Request ID</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Value</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "var(--border-primary)" }}>
                {workflows.map((item) => (
                  <tr key={item.id} className="border-b transition-all" style={{ borderColor: "var(--border-primary)" }}>
                    <td className="p-3 font-mono text-cyan-500 font-bold">{item.id}</td>
                    <td className="p-3 font-medium text-[var(--text-secondary)]">{item.class}</td>
                    <td className="p-3 font-mono font-bold text-[var(--text-primary)]">{item.value}</td>
                    <td className="p-3">{getStatusBadge(item.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Employee;
