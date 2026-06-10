import React, { useState, useEffect } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { AppProvider, useApp } from "./context/AppContext";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import AICopilot from "./components/AICopilot";
import QuickActions from "./components/QuickActions";
import AuthShield from "./components/AuthShield";
import PersonalizationModal from "./components/PersonalizationModal";
import Toast from "./components/ui/Toast";
import Dashboard from "./pages/Dashboard";
import Workflows from "./pages/Workflows";
import Finance from "./pages/Finance";
import HR from "./pages/HR";
import Employee from "./pages/Employee";
import { Search, Receipt, GitPullRequest, User, X } from "lucide-react";

export const MainAppContent = () => {
  const { currentUser, currentRole } = useAuth();
  const { workflows, invoices, personnel, addToast } = useApp();

  const [view, setView] = useState("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  // Search variables
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  // Default redirect on login
  useEffect(() => {
    if (currentUser) {
      if (currentRole === "Employee") {
        setView("employee");
      } else {
        setView("dashboard");
      }
    }
  }, [currentUser, currentRole]);

  // Keyboard Shortcuts Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(prev => !prev);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setPrefsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Run Search
  const handleSearchInput = (val) => {
    setSearchQuery(val);
    const q = val.toLowerCase().trim();
    if (!q) {
      setSearchResults([]);
      return;
    }

    const modules = [
      { label: "Executive Dashboard", type: "Module", icon: <Search className="w-3.5 h-3.5" />, action: () => { setView("dashboard"); } },
      { label: "Workflow Approvals", type: "Module", icon: <GitPullRequest className="w-3.5 h-3.5" />, action: () => { setView("workflows"); } },
      { label: "Financial Ledger", type: "Module", icon: <Receipt className="w-3.5 h-3.5" />, action: () => { setView("finance"); } },
      { label: "Human Capital", type: "Module", icon: <User className="w-3.5 h-3.5" />, action: () => { setView("hr"); } },
      { label: "My Workstation", type: "Module", icon: <Search className="w-3.5 h-3.5" />, action: () => { setView("employee"); } }
    ].filter(m => {
      // Filter modules based on permission
      if (m.label === "Executive Dashboard" && !["Admin","Manager","Finance","HR"].includes(currentRole)) return false;
      if (m.label === "Workflow Approvals" && !["Admin","Manager"].includes(currentRole)) return false;
      if (m.label === "Financial Ledger" && !["Admin","Finance"].includes(currentRole)) return false;
      if (m.label === "Human Capital" && !["Admin","HR"].includes(currentRole)) return false;
      return true;
    });

    const items = [
      ...modules,
      ...workflows.map(w => ({ label: `${w.id} — ${w.node}`, type: `Workflow · ${w.status}`, icon: <GitPullRequest className="w-3.5 h-3.5" />, action: () => { setView("workflows"); } })),
      ...invoices.map(inv => ({ label: `${inv.id} — ${inv.vendor}`, type: `Invoice · ${inv.amount}`, icon: <Receipt className="w-3.5 h-3.5" />, action: () => { setView("finance"); } })),
      ...personnel.map(p => ({ label: p.name, type: `${p.role} · ${p.dept}`, icon: <User className="w-3.5 h-3.5" />, action: () => { setView("hr"); } }))
    ].filter(it => it.label.toLowerCase().includes(q));

    setSearchResults(items.slice(0, 8));
  };

  const executeSearchResult = (action) => {
    action();
    setSearchOpen(false);
    setSearchQuery("");
    setSearchResults([]);
  };

  const handleExport = (fmt) => {
    addToast(`Preparing PDF document export...`, "info");
    setTimeout(() => {
      window.print();
    }, 800);
  };

  // Render core views
  const renderView = () => {
    switch (view) {
      case "dashboard":
        return <Dashboard onNavigate={(v) => setView(v)} />;
      case "workflows":
        return <Workflows />;
      case "finance":
        return <Finance />;
      case "hr":
        return <HR />;
      case "employee":
        return <Employee />;
      default:
        return <Dashboard onNavigate={(v) => setView(v)} />;
    }
  };

  return (
    <>
      <Toast />
      <AuthShield />
      
      {currentUser && (
        <div id="app-universe" className="z-10 w-full min-h-screen flex flex-col">
          {/* Header */}
          <Header 
            onSearchTrigger={() => setSearchOpen(true)} 
            onOpenPrefs={() => setPrefsOpen(true)}
            onToggleSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          />

          {/* Body */}
          <div className="flex-1 w-full flex relative overflow-hidden">
            {/* Sidebar */}
            <Sidebar 
              currentView={view} 
              onViewChange={(v) => setView(v)}
              sidebarCollapsed={sidebarCollapsed}
              onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
              mobileOpen={mobileSidebarOpen}
              onCloseMobile={() => setMobileSidebarOpen(false)}
            />

            {/* Main view viewport */}
            <main className="flex-1 p-4 md:p-6 overflow-y-auto" id="workspace-viewport">
              {renderView()}
            </main>
          </div>

          {/* Copilots & Shortcuts */}
          <AICopilot />
          <QuickActions 
            onSearch={() => setSearchOpen(true)} 
            onExport={handleExport}
            onRouteTo={(v) => setView(v)}
          />

          {/* Preferences Settings Modal */}
          <PersonalizationModal 
            open={prefsOpen} 
            onClose={() => setPrefsOpen(false)} 
          />

          {/* Global search palette */}
          {searchOpen && (
            <div 
              id="search-palette" 
              role="dialog" 
              className="fixed inset-0 z-[9500] bg-black/60 flex items-start justify-center pt-20"
              onClick={(e) => { if (e.target.id === "search-palette") setSearchOpen(false); }}
            >
              <div className="search-palette-box relative border border-white/10" style={{ background: "var(--bg-card)" }}>
                <div 
                  className="flex items-center gap-3 px-4 py-3 border-b" 
                  style={{ borderColor: "var(--border-primary)" }}
                >
                  <Search className="w-4 h-4 text-[var(--text-muted)]" />
                  <input 
                    type="text" 
                    placeholder="Search modules, records, workflows..." 
                    value={searchQuery}
                    onChange={(e) => handleSearchInput(e.target.value)}
                    autoFocus
                    className="flex-1 bg-transparent text-sm outline-none text-[var(--text-primary)]"
                  />
                  <button onClick={() => setSearchOpen(false)} className="p-1 rounded text-[var(--text-muted)] hover:text-white">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                
                <div id="palette-results" className="max-h-80 overflow-y-auto p-2 space-y-1">
                  {searchResults.length > 0 ? (
                    searchResults.map((it, idx) => (
                      <button 
                        key={idx}
                        onClick={() => executeSearchResult(it.action)}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left cursor-pointer hover:bg-blue-500/10 transition-all border border-transparent"
                      >
                        <div className="text-blue-400">
                          {it.icon}
                        </div>
                        <div>
                          <div className="text-xs font-medium text-[var(--text-primary)]">{it.label}</div>
                          <div className="text-[10px] text-[var(--text-muted)]">{it.type}</div>
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="text-xs px-3 py-2 text-[var(--text-muted)]">
                      {searchQuery ? "No results found." : "Type to search records, modules and actions..."}
                    </div>
                  )}
                </div>
                
                <div 
                  className="px-4 py-2 border-t text-[10px] font-mono flex gap-4 text-[var(--text-muted)]" 
                  style={{ borderColor: "var(--border-primary)" }}
                >
                  <span>ESC close</span>
                  <span>↵ select</span>
                </div>
              </div>
            </div>
          )}

          {/* Footer */}
          <footer 
            className="w-full glass-panel border-t px-4 md:px-6 py-2 flex flex-col md:flex-row items-center justify-between text-[10px] font-mono z-40"
            style={{ borderColor: "var(--border-primary)", color: "var(--text-muted)" }}
          >
            <div>AETHER NETWORKS // SECURITY: SHIELD-ON // v9.0.0</div>
            <div className="flex items-center gap-4 mt-1 md:mt-0">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 block animate-pulse"></span>
                SECURE TUNNEL ONLINE
              </span>
              <span>TIMESTAMP: {new Date().toISOString().replace("T", " ").substring(0, 19)} UTC</span>
            </div>
          </footer>
        </div>
      )}
    </>
  );
};

export const App = () => {
  return (
    <AuthProvider>
      <AppProvider>
        <MainAppContent />
      </AppProvider>
    </AuthProvider>
  );
};

export default App;
