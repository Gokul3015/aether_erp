import React, { useState } from "react";
import { Zap, Search, FileDown, Clock, GitPullRequest } from "lucide-react";

export const QuickActions = ({ onSearch, onExport, onRouteTo }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-6 left-6 z-[7900]">
      {/* Shortcut Menu */}
      <div 
        id="quick-actions-menu" 
        className={`mb-2 space-y-2 transition-all duration-200 ${
          open 
            ? "opacity-100 translate-y-0" 
            : "opacity-0 translate-y-4 pointer-events-none"
        }`}
      >
        <button 
          onClick={() => { onSearch(); setOpen(false); }} 
          className="flex items-center gap-2 px-3 py-2 rounded-xl shadow-lg text-xs font-medium cursor-pointer transition-all border hover:border-slate-500"
          style={{ background: "var(--bg-card)", color: "var(--text-primary)", borderColor: "var(--border-primary)" }}
        >
          <Search className="w-3.5 h-3.5 text-blue-400" />
          Search
        </button>
        <button 
          onClick={() => { onExport("pdf"); setOpen(false); }} 
          className="flex items-center gap-2 px-3 py-2 rounded-xl shadow-lg text-xs font-medium cursor-pointer transition-all border hover:border-slate-500"
          style={{ background: "var(--bg-card)", color: "var(--text-primary)", borderColor: "var(--border-primary)" }}
        >
          <FileDown className="w-3.5 h-3.5 text-red-400" />
          Export PDF
        </button>
        <button 
          onClick={() => { onRouteTo("workflows"); setOpen(false); }} 
          className="flex items-center gap-2 px-3 py-2 rounded-xl shadow-lg text-xs font-medium cursor-pointer transition-all border hover:border-slate-500"
          style={{ background: "var(--bg-card)", color: "var(--text-primary)", borderColor: "var(--border-primary)" }}
        >
          <GitPullRequest className="w-3.5 h-3.5 text-purple-400" />
          Workflows
        </button>
      </div>

      {/* Trigger Button */}
      <button 
        onClick={() => setOpen(!open)} 
        className="w-12 h-12 rounded-full bg-gradient-to-tr from-slate-700 to-slate-600 hover:from-slate-600 hover:to-slate-500 text-white flex items-center justify-center shadow-xl cursor-pointer transition-all active:scale-90 border"
        style={{ borderColor: "var(--border-primary)" }}
        title="Quick Actions"
      >
        <Zap className="w-5 h-5 text-yellow-400" />
      </button>
    </div>
  );
};

export default QuickActions;
