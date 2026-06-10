import React from "react";
import { useApp } from "../../context/AppContext";
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from "lucide-react";

export const Toast = () => {
  const { toasts } = useApp();

  const colors = {
    success: "bg-emerald-600",
    error: "bg-red-600",
    warning: "bg-amber-500",
    info: "bg-blue-600"
  };

  const getIcon = (type) => {
    switch (type) {
      case "success": return <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />;
      case "error": return <XCircle className="w-4 h-4 shrink-0 mt-0.5" />;
      case "warning": return <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />;
      default: return <Info className="w-4 h-4 shrink-0 mt-0.5" />;
    }
  };

  return (
    <div id="toast-container" className="fixed top-5 right-5 z-[9999] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="toast-enter flex items-start gap-3 p-4 rounded-2xl text-white text-xs shadow-2xl pointer-events-auto border border-white/15 backdrop-blur-lg"
          style={{ backgroundColor: colors[t.type] || colors.info }}
        >
          {getIcon(t.type)}
          <div className="flex-1 font-medium">{t.msg}</div>
        </div>
      ))}
    </div>
  );
};

export default Toast;
