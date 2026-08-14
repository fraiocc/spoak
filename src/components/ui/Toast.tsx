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

      <div className="fixed top-3 left-1/2 -translate-x-1/2 z-[9999] flex md:hidden flex-col items-center gap-2 pointer-events-none w-auto max-w-[90vw]">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: -24, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.85 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              className={`pointer-events-auto flex items-center gap-2.5 rounded-full px-4 py-2.5 text-xs font-medium shadow-2xl backdrop-blur-2xl border ${
                t.type === "success"
                  ? "bg-[#0c120f]/95 border-emerald-500/25 text-emerald-300"
                  : t.type === "error"
                  ? "bg-[#140b0d]/95 border-red-500/25 text-red-300"
                  : "bg-[#0e0e12]/95 border-white/[0.08] text-zinc-200"
              }`}
            >
              {t.type === "success" && <IconCheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />}
              {t.type === "error" && <IconXCircle className="h-4 w-4 text-red-400 shrink-0" />}
              {t.type === "info" && <IconInfoCircle className="h-4 w-4 text-indigo-400 shrink-0" />}
              <span className="truncate max-w-[70vw]">{t.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[9999] hidden md:flex flex-col items-center gap-2.5 pointer-events-none w-auto">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 24, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 450, damping: 30 }}
              className={`pointer-events-auto flex items-center gap-3 rounded-2xl px-5 py-3 text-sm font-medium shadow-2xl backdrop-blur-xl border ${
                t.type === "success"
                  ? "bg-[#121915]/95 border-emerald-500/20 text-emerald-300"
                  : t.type === "error"
                  ? "bg-[#1a1214]/95 border-red-500/20 text-red-300"
                  : "bg-[#141418]/95 border-white/[0.08] text-zinc-200"
              }`}
            >
              {t.type === "success" && <IconCheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />}
              {t.type === "error" && <IconXCircle className="h-4 w-4 text-red-400 shrink-0" />}
              {t.type === "info" && <IconInfoCircle className="h-4 w-4 text-indigo-400 shrink-0" />}
              <span>{t.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
