import React, { useState, useRef, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useApp } from "../context/AppContext";
import { ShieldAlert, KeyRound, User, Lock, Eye, EyeOff, Fingerprint, ArrowRight } from "lucide-react";

export const AuthShield = () => {
  const { 
    currentUser, 
    mfaChallenge, 
    tempRole, 
    initiateLogin, 
    confirmMFA, 
    cancelMFA 
  } = useAuth();
  const { addToast } = useApp();

  const [role, setRole] = useState("Admin");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", ""]);
  const [shake, setShake] = useState(false);
  const otpRefs = [useRef(), useRef(), useRef(), useRef(), useRef()];

  // Reset inputs when MFA starts
  useEffect(() => {
    if (mfaChallenge) {
      setOtp(["", "", "", "", ""]);
      setTimeout(() => {
        otpRefs[0].current?.focus();
      }, 100);
    }
  }, [mfaChallenge]);

  if (currentUser) return null;

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 400);
  };

  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    const result = await initiateLogin(role, password);
    if (!result.success) {
      addToast(result.error || "Credentials invalid", "error");
      triggerShake();
    } else {
      addToast("Password authenticated. Enter MFA token.", "info");
    }
  };

  const handleOtpChange = (value, idx) => {
    const cleanValue = value.replace(/[^0-9]/g, "");
    if (!cleanValue) return;

    const newOtp = [...otp];
    newOtp[idx] = cleanValue[0];
    setOtp(newOtp);

    // Shift focus forward
    if (idx < 4) {
      otpRefs[idx + 1].current.focus();
    } else {
      // Validate once fully typed
      const fullCode = newOtp.join("");
      if (fullCode.length === 5) {
        verifyCode(fullCode);
      }
    }
  };

  const handleOtpKeyDown = (e, idx) => {
    if (e.key === "Backspace") {
      if (!otp[idx] && idx > 0) {
        const newOtp = [...otp];
        newOtp[idx - 1] = "";
        setOtp(newOtp);
        otpRefs[idx - 1].current.focus();
      } else {
        const newOtp = [...otp];
        newOtp[idx] = "";
        setOtp(newOtp);
      }
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const data = e.clipboardData.getData("text").trim();
    if (/^\d{5}$/.test(data)) {
      const charArr = data.split("");
      setOtp(charArr);
      otpRefs[4].current.focus();
      verifyCode(data);
    }
  };

  const verifyCode = async (codeVal) => {
    const finalCode = codeVal || otp.join("");
    const result = await confirmMFA(finalCode);
    if (!result.success) {
      addToast(result.error || "Invalid MFA code", "error");
      triggerShake();
      setOtp(["", "", "", "", ""]);
      otpRefs[0].current?.focus();
    } else {
      addToast("Access authorized. Redirecting to core panel...", "success");
    }
  };

  return (
    <div id="auth-shield" className="fixed inset-0 z-[9000] flex items-center justify-center p-4 bg-[#030712]">
      {/* Background Blobs inside shield */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-900/20 rounded-full blur-[140px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-purple-900/20 rounded-full blur-[160px]"></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        {!mfaChallenge ? (
          /* Login Card */
          <div 
            id="login-card" 
            className={`login-card-bg w-full rounded-2xl p-8 shadow-2xl relative overflow-hidden transition-all duration-300 border border-white/5 glass-panel ${shake ? "animate-shake" : ""}`}
            style={{ background: "rgba(15, 23, 42, 0.92)" }}
          >
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600"></div>
            
            <div className="flex flex-col items-center mb-8 text-center">
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20 mb-3 animate-float">
                <ShieldAlert className="w-8 h-8 text-white" />
              </div>
              <h1 className="font-display text-2xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                AETHER SYSTEMS ENGINE
              </h1>
              <p className="text-xs mt-1 uppercase tracking-widest text-[#64748b]">
                Enterprise Core Quantum Access v9.0
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider mb-1.5 font-semibold text-[#cbd5e1]">
                  System Identity
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748b]" />
                  <select 
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full glass-input pl-10 pr-4 py-2.5 rounded-xl text-sm cursor-pointer border border-white/10"
                    style={{ background: "rgba(31, 41, 55, 0.6)" }}
                  >
                    <option value="Admin" className="bg-slate-900">System Administrator (Global Root)</option>
                    <option value="Manager" className="bg-slate-900">Operations Manager</option>
                    <option value="Finance" className="bg-slate-900">Chief Financial Controller</option>
                    <option value="HR" className="bg-slate-900">Human Resources Director</option>
                    <option value="Employee" className="bg-slate-900">Associate Staff</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider mb-1.5 font-semibold text-[#cbd5e1]">
                  Access Core Keypass
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748b]" />
                  <input 
                    type={showPassword ? "text" : "password"} 
                    placeholder="••••••••" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full glass-input pl-10 pr-10 py-2.5 rounded-xl text-sm border border-white/10"
                    style={{ background: "rgba(31, 41, 55, 0.6)" }}
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)} 
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded cursor-pointer text-[#64748b] hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <p className="text-[10px] text-center text-[#64748b]">
                Demo: Role + <span className="font-mono text-blue-400">{role.toLowerCase()}123</span> (e.g. admin123)
              </p>

              <button 
                type="submit" 
                className="w-full mt-1 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-semibold py-2.5 px-4 rounded-xl transition-all duration-300 active:scale-95 shadow-lg shadow-cyan-500/15 flex items-center justify-center gap-2 text-sm font-display cursor-pointer"
              >
                <span>Initialize Authentication</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-5 pt-4 border-t text-center text-[10px] border-white/5 text-[#64748b]">
              SECURE GATEWAY // ENCRYPTION: 4096-BIT QUANTUM SHIELD
            </div>
          </div>
        ) : (
          /* OTP Card */
          <div 
            id="otp-card" 
            className={`w-full rounded-2xl p-8 shadow-2xl relative overflow-hidden transition-all duration-300 border border-white/5 glass-panel ${shake ? "animate-shake" : ""}`}
            style={{ background: "rgba(15, 23, 42, 0.92)" }}
          >
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500"></div>
            
            <div className="flex flex-col items-center mb-6 text-center">
              <div className="w-14 h-14 rounded-full bg-purple-500/10 border border-purple-500/30 flex items-center justify-center mb-3">
                <KeyRound className="w-6 h-6 text-purple-400" />
              </div>
              <h2 className="font-display text-xl font-bold text-white">Quantum MFA Terminal</h2>
              <p className="text-xs mt-1 text-[#64748b]">
                Enter verification code — demo code is <span className="font-mono text-purple-400">12345</span>
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex justify-center gap-2" onPaste={handleOtpPaste}>
                {otp.map((val, idx) => (
                  <input
                    key={idx}
                    ref={otpRefs[idx]}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={val}
                    onChange={(e) => handleOtpChange(e.target.value, idx)}
                    onKeyDown={(e) => handleOtpKeyDown(e, idx)}
                    className="otp-box w-12 h-14 text-center text-xl font-bold font-display rounded-xl focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none transition-all border border-white/10"
                    style={{ background: "rgba(31, 41, 55, 0.6)", color: "#f1f5f9" }}
                  />
                ))}
              </div>

              <div className="flex gap-3 text-xs">
                <button 
                  type="button"
                  onClick={cancelMFA} 
                  className="w-1/3 font-medium py-2 px-3 rounded-xl transition-all cursor-pointer border border-white/10 text-[#cbd5e1]"
                  style={{ background: "rgba(31, 41, 55, 0.6)" }}
                >
                  Abort
                </button>
                <button 
                  type="button"
                  onClick={() => verifyCode()} 
                  className="w-2/3 bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-500 hover:to-pink-400 text-white font-semibold py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-purple-500/15"
                >
                  <Fingerprint className="w-4 h-4" /> Verify Identity
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthShield;
// Export to use directly in App
