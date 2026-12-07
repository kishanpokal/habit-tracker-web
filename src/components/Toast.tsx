"use client";

import { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from "lucide-react";

type ToastType = "success" | "error" | "info" | "warning";

type Toast = {
  id: string;
  type: ToastType;
  message: string;
};

type ToastContextType = {
  addToast: (type: ToastType, message: string) => void;
};

const ToastContext = createContext<ToastContextType>({ addToast: () => {} });

export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((type: ToastType, message: string) => {
    const id = Date.now().toString() + Math.random();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const toastIcons = {
    success: <CheckCircle2 className="w-4 h-4 text-[#E54837] dark:text-[#FF5C4A]" />,
    error: <AlertCircle className="w-4 h-4 text-[#EA580C] dark:text-[#FB923C]" />,
    info: <Info className="w-4 h-4 text-[#D99B26] dark:text-[#F5B942]" />,
    warning: <AlertTriangle className="w-4 h-4 text-[#D97706] dark:text-[#FBBF24]" />,
  };

  const toastBorders = {
    success: "border-[#E54837]/30 dark:border-[#FF5C4A]/30",
    error: "border-[#EA580C]/30 dark:border-[#FB923C]/30",
    info: "border-[#D99B26]/30 dark:border-[#F5B942]/30",
    warning: "border-[#D97706]/30 dark:border-[#FBBF24]/30",
  };

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}

      {/* Floating Container */}
      <div className="fixed bottom-18 sm:bottom-6 right-4 sm:right-6 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-xl bg-white/95 dark:bg-[#111114]/95 backdrop-blur-xl ${toastBorders[toast.type]}`}
          >
            <div className="flex-shrink-0">{toastIcons[toast.type]}</div>
            <p className="text-xs font-bold text-[#141416] dark:text-[#FAFAFA] flex-1 leading-snug">
              {toast.message}
            </p>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA] transition-colors flex-shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
