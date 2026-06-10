import React, { useState, useRef, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useApp } from "../context/AppContext";
import { Bot, X, Mic, Send, Loader } from "lucide-react";

export const AICopilot = () => {
  const { currentRole } = useAuth();
  const { addToast } = useApp();

  const [chatVisible, setChatVisible] = useState(false);
  const [messages, setMessages] = useState([
    { 
      id: 1, 
      text: "Greetings. I'm tracking all operational metrics in real-time. How can I optimize your workflow today?", 
      sender: "bot" 
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [thinking, setThinking] = useState(false);
  const chatBottomRef = useRef();

  // Auto scroll
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, thinking]);

  const handleSend = (textToSend) => {
    const text = (textToSend || inputText).trim();
    if (!text) return;

    // Add user bubble
    const userMsg = { id: Date.now(), text, sender: "user" };
    setMessages(prev => [...prev, userMsg]);
    setInputText("");
    
    // Trigger thinking state
    setThinking(true);

    setTimeout(() => {
      setThinking(false);
      const low = text.toLowerCase();
      let reply = "Query acknowledged. Analyzing cross-system data patterns and operational metrics in real-time.";
      
      if (low.includes("anomaly") || low.includes("variance")) {
        reply = "⚠️ Invoice #INV-2026-892 shows anomalous billing cross-match. Recommend immediate ledger isolation via Finance module.";
      } else if (low.includes("financial") || low.includes("q2") || low.includes("revenue")) {
        reply = "📊 Q2 Revenue: $6.8M (+18.4% QoQ). Gross margin healthy at 81.4%. Cash flow positive across all 6 operational nodes.";
      } else if (low.includes("hr") || low.includes("productivity") || low.includes("employee")) {
        reply = "👥 Team productivity: 96.2% average. Retention at 98.4%. 14 employees currently on approved leave.";
      } else if (low.includes("workflow") || low.includes("approval")) {
        reply = "⚡ 3 workflows pending your authorization. AI auto-processed 142 this week. Escalation rate: 0.00%.";
      } else if (low.includes("summary") || low.includes("executive")) {
        reply = "📋 Executive Summary: Revenue $14.89M ↑12.4% | Headcount 1,482 | 3 pending approvals | AI Score 85/100 | System uptime 99.97%";
      }

      setMessages(prev => [...prev, { id: Date.now() + 1, text: reply, sender: "bot" }]);
    }, 1100);
  };

  const handleVoiceSimulation = () => {
    addToast("Voice input activated...", "info");
    setInputText("Generate executive summary for Q2 2026");
    setTimeout(() => {
      handleSend("Generate executive summary for Q2 2026");
    }, 1200);
  };

  return (
    <div id="ai-copilot-nexus" className="fixed bottom-20 right-6 z-[8000] flex flex-col items-end">
      {/* Copilot Chat Window */}
      <div 
        id="ai-chat-window" 
        className={`w-80 h-[420px] rounded-2xl shadow-2xl overflow-hidden mb-3 flex flex-col transition-all duration-300 origin-bottom-right ${
          chatVisible 
            ? "opacity-100 translate-y-0 scale-100" 
            : "opacity-0 translate-y-10 scale-95 pointer-events-none"
        }`}
        style={{ background: "var(--bg-card)", border: "1px solid var(--border-primary)" }}
      >
        <div 
          className="border-b p-3 flex items-center justify-between bg-gradient-to-r from-blue-600/20 to-purple-600/20" 
          style={{ borderColor: "var(--border-primary)" }}
        >
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></div>
            <div>
              <span className="text-xs font-bold font-display tracking-wide block text-[var(--text-primary)]">
                AETHER CO-PILOT V2
              </span>
              <span className="text-[9px] text-cyan-500 font-mono uppercase tracking-wider block">
                Predictive Cognitive Support
              </span>
            </div>
          </div>
          <button 
            onClick={() => setChatVisible(false)} 
            className="p-1 rounded-lg cursor-pointer text-[var(--text-muted)] hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Message canvas */}
        <div className="flex-1 p-3 overflow-y-auto text-xs space-y-3">
          {messages.map((m) => {
            const isBot = m.sender === "bot";
            return (
              <div 
                key={m.id} 
                className={`flex gap-2 items-start fade-in ${!isBot ? "justify-end" : ""}`}
              >
                {isBot && (
                  <div className="w-6 h-6 rounded bg-blue-600 flex items-center justify-center shrink-0 text-[10px] font-bold text-white">
                    AI
                  </div>
                )}
                <div 
                  className={`p-2.5 rounded-2xl text-xs max-w-[82%] border ${
                    isBot 
                      ? "rounded-tl-none text-[var(--text-secondary)] border-transparent" 
                      : "rounded-tr-none bg-blue-600/20 border-blue-500/30 text-blue-200"
                  }`}
                  style={{ backgroundColor: isBot ? "var(--bg-secondary)" : undefined }}
                >
                  {m.text}
                </div>
                {!isBot && (
                  <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-slate-700 to-slate-600 flex items-center justify-center shrink-0 text-[9px] font-bold text-cyan-400 font-mono uppercase">
                    {getRoleInitials(currentRole)}
                  </div>
                )}
              </div>
            );
          })}

          {thinking && (
            <div className="flex gap-2 items-center text-[11px] italic text-[var(--text-muted)]">
              <Loader className="w-4 h-4 text-blue-500 animate-spin" />
              <span>Synthesizing...</span>
            </div>
          )}
          <div ref={chatBottomRef} />
        </div>

        {/* Suggestions Bar */}
        <div 
          className="p-2 border-t flex flex-wrap gap-1" 
          style={{ borderColor: "var(--border-primary)", background: "var(--bg-secondary)" }}
        >
          <button 
            onClick={() => handleSend("Analyze anomaly variances")} 
            className="text-[10px] px-2 py-0.5 rounded-lg cursor-pointer transition-all border text-[var(--text-secondary)] hover:text-white"
            style={{ background: "var(--bg-input)", borderColor: "var(--border-input)" }}
          >
            Analyze Anomalies
          </button>
          <button 
            onClick={() => handleSend("Synthesize Q2 financials")} 
            className="text-[10px] px-2 py-0.5 rounded-lg cursor-pointer transition-all border text-[var(--text-secondary)] hover:text-white"
            style={{ background: "var(--bg-input)", borderColor: "var(--border-input)" }}
          >
            Q2 Financials
          </button>
          <button 
            onClick={() => handleSend("HR productivity report")} 
            className="text-[10px] px-2 py-0.5 rounded-lg cursor-pointer transition-all border text-[var(--text-secondary)] hover:text-white"
            style={{ background: "var(--bg-input)", borderColor: "var(--border-input)" }}
          >
            HR Report
          </button>
        </div>

        {/* Message Input */}
        <div 
          className="p-2 border-t flex items-center gap-1.5" 
          style={{ borderColor: "var(--border-primary)", background: "var(--bg-card)" }}
        >
          <button 
            onClick={handleVoiceSimulation}
            className="p-1.5 rounded-lg cursor-pointer transition-all border text-[var(--text-muted)] hover:text-white"
            style={{ background: "var(--bg-input)", borderColor: "var(--border-input)" }}
          >
            <Mic className="w-3.5 h-3.5" />
          </button>
          <input 
            type="text" 
            placeholder="Query core analytics..." 
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") handleSend(); }}
            className="flex-1 glass-input text-xs px-2.5 py-1.5 rounded-xl border border-white/10"
          />
          <button 
            onClick={() => handleSend()}
            className="p-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white cursor-pointer transition-all shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Floating Toggle Bubble */}
      <button 
        onClick={() => setChatVisible(!chatVisible)} 
        className="w-14 h-14 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white flex items-center justify-center shadow-2xl animate-pulse-glow border border-white/20 transition-transform active:scale-90 cursor-pointer"
        title="AI Co-Pilot"
      >
        <Bot className="w-6 h-6" />
      </button>
    </div>
  );
};

const getRoleInitials = (role) => {
  if (!role) return "OP";
  return role.substring(0, 2);
};

export default AICopilot;
