import React from "react";
import { useAuth } from "../context/AuthContext";
import { useApp } from "../context/AppContext";
import { 
  LayoutDashboard, GitPullRequest, Landmark, 
  HeartHandshake, Terminal, ChevronLeft, ChevronRight 
} from "lucide-react";

export const Sidebar = ({ 
  currentView, 
  onViewChange, 
  sidebarCollapsed, 
  onToggleCollapse, 
  mobileOpen, 
  onCloseMobile 
}) => {
  const { currentRole, prefs } = useAuth();
  const { systemHealth, activities } = useApp();

  const MODULES = [
    { id: "dashboard", name: "Executive Dashboard", icon: <LayoutDashboard className="w-4 h-4 shrink-0" />, roles: ["Admin", "Manager", "Finance", "HR"] },
    { id: "workflows", name: "Workflow Approvals", icon: <GitPullRequest className="w-4 h-4 shrink-0" />, roles: ["Admin", "Manager"] },
    { id: "finance", name: "Financial Ledger", icon: <Landmark className="w-4 h-4 shrink-0" />, roles: ["Admin", "Finance"] },
    { id: "hr", name: "Human Capital", icon: <HeartHandshake className="w-4 h-4 shrink-0" />, roles: ["Admin", "HR"] },
    { id: "employee", name: "My Workstation", icon: <Terminal className="w-4 h-4 shrink-0" />, roles: ["Admin", "Employee", "Manager", "Finance", "HR"] }
  ];

  // Filter modules based on logged-in role
  const permittedModules = MODULES.filter(m => m.roles.includes(currentRole));

  return (
    <>
      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div 
          id="sidebar-overlay" 
          className="fixed inset-0 bg-black/50 z-[190] backdrop-blur-sm md:hidden"
          onClick={onCloseMobile}
        ></div>
      )}

      <aside 
        id="main-sidebar" 
        className={`glass-panel-sidebar flex flex-col justify-between shrink-0 z-30 h-auto md:h-auto ${
          sidebarCollapsed ? "sidebar-collapsed w-[64px]" : "w-64"
        } ${mobileOpen ? "mobile-open" : ""}`}
        style={{ borderRight: "1px solid var(--border-sidebar)" }}
      >
        <div className="p-3 space-y-5 overflow-y-auto flex-1">
          {/* Modules Navigation */}
          <div>
            <div className="text-[10px] uppercase font-mono tracking-widest px-3 mb-2 font-bold text-[var(--text-muted)]">
              {!sidebarCollapsed ? "Operation Modules" : "Ops"}
            </div>
            
            <nav className="space-y-1">
              {permittedModules.map((mod) => {
                const isActive = currentView === mod.id;
                return (
                  <button
                    key={mod.id}
                    onClick={() => {
                      onViewChange(mod.id);
                      onCloseMobile();
                    }}
                    className="w-full text-left py-2.5 px-3 rounded-xl text-xs font-medium flex items-center gap-3 transition-all duration-200 cursor-pointer"
                    style={{
                      color: isActive ? "#60a5fa" : "var(--text-muted)",
                      backgroundColor: isActive ? "rgba(59, 130, 246, 0.1)" : "transparent",
                      borderColor: isActive ? "rgba(59, 130, 246, 0.25)" : "transparent",
                      borderWidth: "1px"
                    }}
                    title={mod.name}
                  >
                    {mod.icon}
                    <span className="sidebar-text-label">{mod.name}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* System Health Monitor (if preference active) */}
          {prefs.sysHealth && !sidebarCollapsed && (
            <div className="fade-in">
              <div className="text-[10px] uppercase font-mono tracking-widest px-3 mb-2 font-bold text-[var(--text-muted)]">
                Live System Health
              </div>
              
              <div 
                className="p-3 rounded-xl space-y-3 border"
                style={{ background: "var(--bg-secondary)", borderColor: "var(--border-primary)" }}
              >
                <div>
                  <div className="flex justify-between text-[11px] mb-1.5">
                    <span className="text-[var(--text-secondary)]">CPU / Node Load</span>
                    <span className="font-mono text-cyan-500 font-bold">{systemHealth.cpuLoad}%</span>
                  </div>
                  <div className="health-bar">
                    <div 
                      className="health-bar-fill bg-gradient-to-r from-cyan-500 to-blue-500" 
                      style={{ width: `${systemHealth.cpuLoad}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1.5">
                    <span className="text-[var(--text-secondary)]">Memory Allocation</span>
                    <span className="font-mono text-purple-400 font-bold">{systemHealth.memAllocation}%</span>
                  </div>
                  <div className="health-bar">
                    <div 
                      className="health-bar-fill bg-gradient-to-r from-purple-500 to-pink-500" 
                      style={{ width: `${systemHealth.memAllocation}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1.5">
                    <span className="text-[var(--text-secondary)]">Budget Safe Margin</span>
                    <span className="font-mono text-emerald-400 font-bold">{systemHealth.budgetSafeMargin}</span>
                  </div>
                  <div className="health-bar">
                    <div 
                      className="health-bar-fill bg-gradient-to-r from-emerald-500 to-teal-400" 
                      style={{ width: systemHealth.budgetSafeMargin }}
                    ></div>
                  </div>
                </div>

                <div className="pt-1 border-t" style={{ borderColor: "var(--border-primary)" }}>
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-[var(--text-muted)]">API Latency</span>
                    <span className="font-mono text-emerald-400 font-bold">{systemHealth.apiLatency}ms</span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] mt-1">
                    <span className="text-[var(--text-muted)]">Uptime</span>
                    <span className="font-mono text-blue-400 font-bold">{systemHealth.uptime}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Recent Activity feed (if preference active) */}
          {prefs.activity && !sidebarCollapsed && (
            <div className="sidebar-text-label fade-in">
              <div className="text-[10px] uppercase font-mono tracking-widest px-3 mb-2 font-bold text-[var(--text-muted)]">
                Recent Activity
              </div>
              
              <div className="space-y-1.5 px-1">
                {activities.slice(0, 3).map((ev, idx) => {
                  // Class colors mapping
                  const colors = {
                    emerald: "bg-emerald-600/60",
                    blue: "bg-blue-600/60",
                    purple: "bg-purple-600/60",
                    cyan: "bg-cyan-600/60",
                    amber: "bg-amber-600/60",
                    red: "bg-red-600/60"
                  };
                  return (
                    <div 
                      key={idx}
                      className="flex items-start gap-2 p-2 rounded-xl border text-xs"
                      style={{ background: "var(--bg-secondary)", borderColor: "var(--border-primary)" }}
                    >
                      <div className={`w-5 h-5 rounded-full ${colors[ev.color] || "bg-slate-600"} flex items-center justify-center text-[9px] font-bold text-white shrink-0`}>
                        {ev.user.substring(0, 1)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] font-medium text-[var(--text-primary)] truncate">{ev.user}</div>
                        <div className="text-[9px] text-[var(--text-muted)] truncate">{ev.action}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar size toggles */}
        <div 
          className="p-3 border-t flex items-center justify-between" 
          style={{ borderColor: "var(--border-primary)" }}
        >
          {!sidebarCollapsed && (
            <span className="text-[10px] font-mono text-[var(--text-muted)]">
              SECURE // AUTH-OK
            </span>
          )}
          
          <button 
            onClick={onToggleCollapse} 
            className="p-1.5 rounded-lg transition-all cursor-pointer border text-[var(--text-secondary)] hover:text-white"
            style={{ background: "var(--bg-secondary)", borderColor: "var(--border-primary)" }}
          >
            {sidebarCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
