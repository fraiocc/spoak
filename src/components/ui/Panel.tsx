import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PanelProps {
  className?: string;
  children: ReactNode;
}

export function Panel({ className, children }: PanelProps) {
  return (
    <div className={cn("ui-panel rounded-[32px] bg-[var(--surface)]", className)}>
      {children}
    </div>
  );
}
