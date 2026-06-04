"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IconCheckCircle, IconXCircle, IconInfoCircle } from "@/components/ui/Icons";

interface Toast {
  id: number;
  message: string;
  type: "success" | "error" | "info";
}

interface ToastContextValue {
  toast: (message: string, type?: Toast["type"]) => void;
}

const ToastContext = createContext<ToastContextValue>({ toast: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

let _id = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((message: string, type: Toast["type"] = "success") => {
    const id = ++_id;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000);
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 md:top-6 md:right-6 md:left-auto md:translate-x-0 z-[9999] flex flex-col items-center md:items-end gap-3 pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: -20, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -15, scale: 0.8 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              className={`pointer-events-auto flex items-center gap-3 rounded-full border glass-panel-heavy px-5 py-3 text-sm font-bold shadow-[0_0_40px_rgba(0,0,0,0.5)] backdrop-blur-2xl ${
                t.type === "success" ? "border-primary/50 bg-primary/10 text-primary shadow-[0_0_30px_rgba(16,185,129,0.2)]" :
                t.type === "error"   ? "border-red-500/50 bg-red-500/10 text-red-400 shadow-[0_0_30px_rgba(239,68,68,0.2)]" :
                                       "border-glass-border bg-white/10 text-white"
              }`}
            >
              {t.type === "success" && <IconCheckCircle className="h-5 w-5" />}
              {t.type === "error" && <IconXCircle className="h-5 w-5" />}
              {t.type === "info" && <IconInfoCircle className="h-5 w-5" />}
              {t.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
