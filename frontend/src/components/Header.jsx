import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { useApp } from "../context/AppContext";
import { 
  Atom, Search, Moon, Sun, Maximize2, Bell, LogOut, 
  Settings, LayoutDashboard, Menu, CheckCircle2, 
  AlertCircle, AlertTriangle, Info, X 
} from "lucide-react";

export const Header = ({ onSearchTrigger, onOpenPrefs, onToggleSidebar }) => {
  const { currentUser, currentRole, toggleTheme, logout } = useAuth();
  const { notifications, clearNotifications, addToast, pushCustomAudit } = useApp();

  // Clock state
  const [clockActive, setClockActive] = useState(false);
  const [clockSeconds, setClockSeconds] = useState(0);
  const [clockText, setClockText] = useState("00:00:00");

  // Panel state
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef();
  const profileRef = useRef();

  // Clock interval hook
  useEffect(() => {
    let interval;
    if (clockActive) {
      const startTime = Date.now() - clockSeconds * 1000;
      interval = setInterval(() => {
        const totalSecs = Math.floor((Date.now() - startTime) / 1000);
        setClockSeconds(totalSecs);
        
        const h = String(Math.floor(totalSecs / 3600)).padStart(2, "0");
        const m = String(Math.floor((totalSecs % 3600) / 60)).padStart(2, "0");
        const s = String(totalSecs % 60).padStart(2, "0");
        setClockText(`${h}:${m}:${s}`);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [clockActive]);

  // Handle outside clicks to close panels
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (notifOpen && notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileOpen && profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [notifOpen, profileOpen]);

  const toggleClock = () => {
    if (!clockActive) {
      setClockActive(true);
      addToast("Clock-in recorded. Shift tracking started.", "success");
      pushCustomAudit("Clock-in timestamp committed.", "sys");
    } else {
      setClockActive(false);
      setClockSeconds(0);
      setClockText("00:00:00");
      addToast("Clock-out recorded. Shift logged.", "info");
      pushCustomAudit("Clock-out committed.", "sys");
    }
  };

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const handleSignOut = () => {
    pushCustomAudit("Session closed via manual logout.", "sys");
    addToast("Session ended. Goodbye.", "info");
    setTimeout(logout, 500);
  };

  // Compute unread count
  const unreadCount = notifications.filter(n => !n.read).length;

  const getNotifIcon = (type) => {
    switch (type) {
      case "error": return <AlertCircle className="w-3.5 h-3.5 text-red-400" />;
      case "success": return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />;
      case "warning": return <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />;
      default: return <Info className="w-3.5 h-3.5 text-blue-400" />;
    }
  };

  const getRoleInitials = (roleName) => {
    if (!roleName) return "OP";
    return roleName.substring(0, 2).toUpperCase();
  };

  return (
    <header 
      className="w-full glass-panel border-b px-4 md:px-6 py-3 flex items-center justify-between z-40 sticky top-0"
      style={{ background: "var(--bg-header)", borderColor: "var(--border-primary)" }}
    >
      <div className="flex items-center gap-3">
        {/* Mobile menu toggle */}
        <button 
          onClick={onToggleSidebar}
          className="md:hidden p-2 rounded-lg cursor-pointer text-[var(--text-secondary)] hover:text-white"
        >
          <Menu className="w-5 h-5" />
        </button>
        
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center shadow-md shadow-blue-500/25">
          <Atom className="w-5 h-5 text-white" />
        </div>
        
        <div className="hidden sm:block">
          <span className="font-display font-bold text-base tracking-wide bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            AETHER ERP
          </span>
          <div className="text-[10px] text-cyan-500 tracking-widest font-mono uppercase flex items-center gap-1.5 mt-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
            CORE ACTIVE // v9.0
          </div>
        </div>
      </div>

      {/* Global Search trigger */}
      <button 
        onClick={onSearchTrigger} 
        className="hidden md:flex items-center gap-2 w-64 lg:w-80 glass-input px-3 py-2 rounded-xl text-xs cursor-text text-[var(--text-muted)] hover:border-slate-500"
      >
        <Search className="w-3.5 h-3.5 shrink-0" />
        <span className="flex-1 text-left text-slate-400">Search records, modules...</span>
        <kbd 
          className="text-[10px] px-1.5 py-0.5 rounded font-mono border"
          style={{ background: "var(--bg-secondary)", borderColor: "var(--border-input)" }}
        >
          ⌘K
        </kbd>
      </button>

      {/* Header actions */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Clock In/Out */}
        <div className="hidden sm:flex items-center gap-2 glass-input px-2.5 py-1.5 rounded-xl text-xs border border-white/5">
          <button 
            onClick={toggleClock} 
            className={`px-2 py-0.5 rounded-lg transition-all font-semibold cursor-pointer text-[11px] border ${
              clockActive 
                ? "bg-red-600/20 border-red-500/40 text-red-400 hover:bg-red-600/30" 
                : "bg-emerald-600/20 border-emerald-500/40 text-emerald-500 hover:bg-emerald-600/30"
            }`}
          >
            {clockActive ? "Clock Out" : "Clock In"}
          </button>
          
          <div className="text-right">
            <div 
              className="text-[10px] font-mono font-medium" 
              style={{ color: clockActive ? "#34d399" : "var(--text-muted)" }}
            >
              {clockActive ? "Shift Online" : "Shift Off"}
            </div>
            <div className="text-xs font-bold font-mono text-[var(--text-primary)]">
              {clockText}
            </div>
          </div>
        </div>

        {/* Theme Toggle */}
        <div className="flex items-center gap-2" title="Toggle dark/light mode">
          <Moon className="w-3.5 h-3.5 text-blue-400" />
          <button 
            className="theme-toggle" 
            onClick={toggleTheme} 
            aria-label="Toggle theme"
          >
            <span className="theme-toggle-knob"></span>
          </button>
          <Sun className="w-3.5 h-3.5 text-amber-400" />
        </div>

        {/* Fullscreen */}
        <button 
          onClick={handleFullscreen} 
          title="Fullscreen" 
          className="p-2 rounded-xl transition-all cursor-pointer text-[var(--text-secondary)] hover:text-white"
        >
          <Maximize2 className="w-4 h-4" />
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button 
            onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }} 
            className="relative p-2 rounded-xl transition-all cursor-pointer text-[var(--text-secondary)] hover:text-white"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 rounded-full text-white text-[9px] font-bold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
          
          {/* Notification Panel */}
          {notifOpen && (
            <div 
              id="notif-panel" 
              className="absolute right-0 top-12 w-80 glass-panel rounded-2xl shadow-2xl z-50 overflow-hidden" 
              style={{ borderColor: "var(--border-primary)" }}
            >
              <div 
                className="p-3 border-b flex items-center justify-between" 
                style={{ borderColor: "var(--border-primary)" }}
              >
                <span className="text-xs font-bold font-display text-[var(--text-primary)]">Notifications</span>
                <button 
                  onClick={clearNotifications} 
                  className="text-[10px] text-blue-400 hover:underline cursor-pointer"
                >
                  Mark all read
                </button>
              </div>
              
              <div className="max-h-72 overflow-y-auto divide-y" style={{ borderColor: "var(--border-primary)" }}>
                {notifications.length > 0 ? (
                  notifications.map((n) => (
                    <div 
                      key={n.id} 
                      className={`p-3 flex gap-3 cursor-pointer hover:bg-blue-500/5 transition-all ${n.read ? "opacity-60" : ""}`}
                    >
                      <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center shrink-0">
                        {getNotifIcon(n.type)}
                      </div>
                      <div className="flex-1">
                        <div className="text-xs font-semibold text-[var(--text-primary)]">{n.title}</div>
                        <div className="text-[10px] text-[var(--text-muted)] mt-0.5">{n.msg}</div>
                        <div className="text-[10px] mt-1 text-blue-400 font-mono">{n.time}</div>
                      </div>
                      {!n.read && (
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0"></div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-center text-xs text-[var(--text-muted)]">No active notifications</div>
                )}
              </div>
              
              <div 
                className="p-2 text-center border-t" 
                style={{ borderColor: "var(--border-primary)" }}
              >
                <button className="text-[10px] text-blue-400 hover:underline cursor-pointer">
                  View all activity
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <div className="relative" ref={profileRef}>
          <button 
            onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }} 
            className="flex items-center gap-2 cursor-pointer"
          >
            <div className="flex-col text-right hidden sm:flex">
              <div className="text-xs font-bold text-[var(--text-primary)]">{currentUser}</div>
              <div className="text-[10px] font-mono text-purple-400 uppercase tracking-wider">
                {currentRole}
              </div>
            </div>
            
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-xs font-bold text-white uppercase shadow-md">
              {getRoleInitials(currentRole)}
            </div>
          </button>
          
          {/* Profile Dropdown */}
          {profileOpen && (
            <div 
              id="profile-panel" 
              className="absolute right-0 top-12 w-72 glass-panel rounded-2xl shadow-2xl z-50 overflow-hidden" 
              style={{ borderColor: "var(--border-primary)" }}
            >
              <div 
                className="p-4 bg-gradient-to-br from-blue-600/10 to-purple-600/10 border-b" 
                style={{ borderColor: "var(--border-primary)" }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-lg font-bold text-white">
                    {getRoleInitials(currentRole)}
                  </div>
                  <div>
                    <div className="font-bold text-sm text-[var(--text-primary)]">{currentUser}</div>
                    <div className="text-[11px] text-purple-400 font-mono uppercase">{currentRole}</div>
                    <div className="text-[10px] text-emerald-400 flex items-center gap-1 mt-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-pulse"></span>
                      Online
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="p-3 space-y-1">
                <button 
                  onClick={() => { setProfileOpen(false); }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs flex items-center gap-2.5 transition-all hover:bg-blue-500/10 text-[var(--text-secondary)] hover:text-white"
                >
                  <Settings className="w-4 h-4" /> Preferences & Settings
                </button>
                <button 
                  onClick={() => { setProfileOpen(false); onOpenPrefs(); }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs flex items-center gap-2.5 transition-all hover:bg-blue-500/10 text-[var(--text-secondary)] hover:text-white"
                >
                  <LayoutDashboard className="w-4 h-4" /> Dashboard Personalization
                </button>
                <button 
                  onClick={handleSignOut} 
                  className="w-full text-left px-3 py-2 rounded-xl text-xs flex items-center gap-2.5 transition-all hover:bg-red-500/10 text-red-400 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
