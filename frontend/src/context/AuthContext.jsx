import React, { createContext, useState, useEffect, useContext } from "react";
import api from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(localStorage.getItem("aether_session_user") || null);
  const [currentRole, setCurrentRole] = useState(localStorage.getItem("aether_session_role") || null);
  const [authToken, setAuthToken] = useState(localStorage.getItem("aether_token") || null);
  
  // MFA workflow state
  const [mfaChallenge, setMfaChallenge] = useState(false);
  const [tempRole, setTempRole] = useState("Admin");

  // UI Theme
  const [theme, setTheme] = useState(localStorage.getItem("aether_theme") || "dark");

  // Dashboard Preferences
  const [prefs, setPrefs] = useState(() => {
    const stored = localStorage.getItem("aether_prefs");
    return stored ? JSON.parse(stored) : {
      aiInsights: true,
      riskMatrix: true,
      sysHealth: true,
      activity: true
    };
  });

  // Apply Theme
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("aether_theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === "dark" ? "light" : "dark"));
  };

  // Inactivity tracking
  useEffect(() => {
    if (!currentUser) return;

    let inactivityTimer;
    const resetTimer = () => {
      clearTimeout(inactivityTimer);
      inactivityTimer = setTimeout(() => {
        logout();
        alert("Session expired due to inactivity.");
      }, 300000); // 5 minutes inactivity
    };

    const events = ["mousemove", "mousedown", "keydown", "scroll", "touchstart"];
    events.forEach(evt => window.addEventListener(evt, resetTimer, true));
    resetTimer();

    return () => {
      clearTimeout(inactivityTimer);
      events.forEach(evt => window.removeEventListener(evt, resetTimer, true));
    };
  }, [currentUser]);

  const initiateLogin = async (role, password) => {
    try {
      const response = await api.auth.login(role, password);
      if (response.success) {
        setTempRole(role);
        setMfaChallenge(true);
        return { success: true };
      }
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const confirmMFA = async (code) => {
    try {
      const response = await api.auth.verifyMFA(tempRole, code);
      if (response.success) {
        setCurrentUser(response.user);
        setCurrentRole(response.role);
        setAuthToken(response.token);
        localStorage.setItem("aether_session_user", response.user);
        localStorage.setItem("aether_session_role", response.role);
        localStorage.setItem("aether_token", response.token);
        setMfaChallenge(false);
        return { success: true };
      }
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const cancelMFA = () => {
    setMfaChallenge(false);
  };

  const logout = () => {
    setCurrentUser(null);
    setCurrentRole(null);
    setAuthToken(null);
    localStorage.removeItem("aether_session_user");
    localStorage.removeItem("aether_session_role");
    localStorage.removeItem("aether_token");
  };

  const savePrefs = (newPrefs) => {
    setPrefs(newPrefs);
    localStorage.setItem("aether_prefs", JSON.stringify(newPrefs));
  };

  return (
    <AuthContext.Provider value={{
      currentUser,
      currentRole,
      authToken,
      mfaChallenge,
      tempRole,
      theme,
      prefs,
      toggleTheme,
      initiateLogin,
      confirmMFA,
      cancelMFA,
      logout,
      savePrefs
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
