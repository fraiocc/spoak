"use client";

import { useEffect, ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IconClose } from "@/components/ui/Icons";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}

export default function Modal({ open, onClose, title, children }: ModalProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-xl"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className="relative z-10 w-full max-w-md rounded-[2.5rem] glass-panel-heavy shadow-[0_0_50px_rgba(0,0,0,0.5)]"
          >
            {title && (
              <div className="flex items-center justify-between border-b border-glass-border bg-glass-40 px-6 py-5 rounded-t-[2.5rem]">
                <h2 className="text-base font-bold text-white font-minecraft">{title}</h2>
                <button
                  onClick={onClose}
                  className="group relative flex h-9 w-9 items-center justify-center rounded-full text-zinc-500 transition-all duration-300 hover:scale-110 hover:bg-red-400/10 hover:text-red-400"
                  aria-label="Close"
                >
                  <IconClose className="h-5 w-5 transition-transform duration-300 group-hover:rotate-90" />
                </button>
              </div>
            )}

            <div className="px-6 py-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
