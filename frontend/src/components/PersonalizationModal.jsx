import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { X } from "lucide-react";

export const PersonalizationModal = ({ open, onClose }) => {
  const { prefs, savePrefs } = useAuth();
  const [localPrefs, setLocalPrefs] = useState({ ...prefs });

  // Sync state when preferences object changes
  useEffect(() => {
    setLocalPrefs({ ...prefs });
  }, [prefs]);

  if (!open) return null;

  const handleCheckboxChange = (key) => {
    setLocalPrefs(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleSave = () => {
    savePrefs(localPrefs);
    onClose();
  };

  return (
    <div 
      id="personalization-modal" 
      className="fixed inset-0 z-[9100] flex items-center justify-center p-4" 
      style={{ background: "rgba(0,0,0,0.6)" }}
    >
      <div 
        className="glass-panel rounded-2xl p-6 w-full max-w-md shadow-2xl border" 
        style={{ borderColor: "var(--border-primary)" }}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-bold text-base text-[var(--text-primary)]">
            Dashboard Personalization
          </h3>
          <button 
            onClick={onClose} 
            className="p-1 rounded cursor-pointer text-[var(--text-muted)] hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        
        <div className="space-y-3 text-xs text-[var(--text-secondary)]">
          <label 
            className="flex items-center justify-between py-2 border-b cursor-pointer" 
            style={{ borderColor: "var(--border-primary)" }}
          >
            <span>Show AI Insights Widget</span>
            <input 
              type="checkbox" 
              checked={localPrefs.aiInsights}
              onChange={() => handleCheckboxChange("aiInsights")}
              className="w-4 h-4 accent-blue-500 cursor-pointer" 
            />
          </label>
          <label 
            className="flex items-center justify-between py-2 border-b cursor-pointer" 
            style={{ borderColor: "var(--border-primary)" }}
          >
            <span>Show Risk Matrix</span>
            <input 
              type="checkbox" 
              checked={localPrefs.riskMatrix}
              onChange={() => handleCheckboxChange("riskMatrix")}
              className="w-4 h-4 accent-blue-500 cursor-pointer" 
            />
          </label>
          <label 
            className="flex items-center justify-between py-2 border-b cursor-pointer" 
            style={{ borderColor: "var(--border-primary)" }}
          >
            <span>Enable Live System Health</span>
            <input 
              type="checkbox" 
              checked={localPrefs.sysHealth}
              onChange={() => handleCheckboxChange("sysHealth")}
              className="w-4 h-4 accent-blue-500 cursor-pointer" 
            />
          </label>
          <label className="flex items-center justify-between py-2 cursor-pointer">
            <span>Activity Timeline</span>
            <input 
              type="checkbox" 
              checked={localPrefs.activity}
              onChange={() => handleCheckboxChange("activity")}
              className="w-4 h-4 accent-blue-500 cursor-pointer" 
            />
          </label>
        </div>
        
        <button 
          onClick={handleSave} 
          className="w-full mt-4 bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-semibold py-2.5 rounded-xl cursor-pointer transition-all active:scale-95 shadow-md hover:from-blue-500 hover:to-cyan-400"
        >
          Save Preferences
        </button>
      </div>
    </div>
  );
};

export default PersonalizationModal;
