"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from "lucide-react";

type ToastType = "success" | "error" | "info" | "warning";

interface Toast {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastContextValue {
  addToast: (type: ToastType, message: string) => void;
}

const ToastContext = createContext<ToastContextValue>({ addToast: () => {} });

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (type: ToastType, message: string) => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
      setTimeout(() => removeToast(id), 4000);
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div
        role="region"
        aria-live="polite"
        aria-label="Notifications"
        className="fixed bottom-24 lg:bottom-6 right-4 z-[90] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-2 sm:px-0"
      >
        <AnimatePresence initial={false}>
          {toasts.map((t) => {
            const badgeStyle =
              t.type === "success"
                ? "bg-[#E9EFFC] text-[#1E449E] border-[#1E449E]/30 dark:bg-[#6B94FF]/15 dark:text-[#6B94FF]"
                : t.type === "error"
                ? "bg-[#FDECEB] text-[#C53024] border-[#C53024]/30 dark:bg-[#F26457]/15 dark:text-[#F26457]"
                : t.type === "warning"
                ? "bg-[#FEF3C7] text-[#B45309] border-[#B45309]/30 dark:bg-[#F5B942]/15 dark:text-[#F5B942]"
                : "bg-[#E3EAF2] text-[#111524] border-[#111524]/20 dark:bg-[#1D2437] dark:text-[#F3F6FA]";

            const Icon =
              t.type === "success"
                ? CheckCircle2
                : t.type === "error"
                ? AlertCircle
                : t.type === "warning"
                ? AlertTriangle
                : Info;

            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.98 }}
                transition={{ duration: 0.18 }}
                className="pointer-events-auto flex items-center gap-3 px-3.5 py-3 rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/20 dark:border-[#F3F6FA]/20 shadow-lg text-xs font-semibold text-[#111524] dark:text-[#F3F6FA]"
              >
                <span
                  className={`w-7 h-7 rounded-lg border flex items-center justify-center flex-shrink-0 ${badgeStyle}`}
                >
                  <Icon className="w-4 h-4" />
                </span>
                <span className="flex-1 leading-snug">{t.message}</span>
                <button
                  type="button"
                  onClick={() => removeToast(t.id)}
                  aria-label="Dismiss notification"
                  className="p-2 rounded-md text-[#4A5568] hover:text-[#111524] dark:text-[#98A4BE] dark:hover:text-[#F3F6FA] transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
