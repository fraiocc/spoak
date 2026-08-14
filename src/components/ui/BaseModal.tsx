"use client";

import React, { useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IconClose } from "@/components/ui/Icons";

export interface BaseModalProps {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: string; // e.g. 'max-w-md', 'max-w-lg', 'max-w-2xl', 'max-w-4xl'
  className?: string;
  showCloseButton?: boolean;
  closeOnBackdropClick?: boolean;
  closeOnEsc?: boolean;
}

export function BaseModal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  maxWidth = "max-w-lg",
  className = "",
  showCloseButton = true,
  closeOnBackdropClick = true,
  closeOnEsc = true,
}: BaseModalProps) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (closeOnEsc && e.key === "Escape") {
        onClose();
      }
    },
    [closeOnEsc, onClose]
  );

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, handleKeyDown]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeOnBackdropClick ? onClose : undefined}
            className="absolute inset-0 bg-black/75 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 8 }}
            transition={{ type: "spring" as const, stiffness: 380, damping: 28 }}
            className={`relative w-full ${maxWidth} bg-[#111115] text-[#f4f4f5] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] ${className}`}
          >
            {(title || showCloseButton) && (
              <div className="flex items-start justify-between px-6 pt-6 pb-4 shrink-0">
                <div className="pr-4">
                  {title && (
                    <h3 className="text-lg font-semibold text-white tracking-tight leading-snug">
                      {title}
                    </h3>
                  )}
                  {description && (
                    <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                      {description}
                    </p>
                  )}
                </div>
                {showCloseButton && (
                  <button
                    onClick={onClose}
                    className="rounded-full p-2 text-zinc-400 hover:text-white hover:bg-white/5 transition-colors shrink-0 ml-auto -mr-2 -mt-1"
                    aria-label="Close"
                  >
                    <IconClose className="h-4 w-4" />
                  </button>
                )}
              </div>
            )}

            <div className="px-6 py-2 overflow-y-auto flex-1 text-sm leading-relaxed">
              {children}
            </div>

            {footer && (
              <div className="px-6 py-4 bg-white/[0.02] flex items-center justify-end gap-3 shrink-0">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default BaseModal;
