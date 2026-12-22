import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  icon?: ReactNode;
  active?: boolean;
}

export function Input({
  label,
  icon,
  active,
  id,
  className,
  ...props
}: InputProps) {
  return (
    <div className="space-y-2 w-full">
      {label && (
        <label
          htmlFor={id}
          className="block text-[13px] font-medium text-[var(--label-secondary)]"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {icon && (
          <span className="pointer-events-none absolute left-4 inline-flex text-[var(--label-tertiary)]">
            {icon}
          </span>
        )}
        <input
          id={id}
          className={cn(
            "h-12 w-full rounded-full px-5 text-[14px] text-[var(--label)] placeholder:text-[var(--label-tertiary)] focus:outline-none transition-colors",
            icon && "pl-11",
            active ? "bg-white/[0.11]" : "bg-white/[0.06] focus:bg-white/[0.10]",
            className
          )}
          {...props}
        />
      </div>
    </div>
  );
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  headerRight?: ReactNode;
}

export function Textarea({
  label,
  headerRight,
  id,
  className,
  ...props
}: TextareaProps) {
  return (
    <div className="space-y-2.5 w-full">
      {(label || headerRight) && (
        <div className="flex items-center justify-between gap-2">
          {label && (
            <label
              htmlFor={id}
              className="text-[13px] font-medium text-[var(--label-secondary)]"
            >
              {label}
            </label>
          )}
          {headerRight}
        </div>
      )}
      <textarea
        id={id}
        className={cn(
          "w-full rounded-[22px] bg-black/50 p-4 text-[14px] leading-relaxed text-[var(--label)] placeholder:text-[var(--label-tertiary)] focus:bg-black/65 focus:outline-none transition-colors",
          className
        )}
        {...props}
      />
    </div>
  );
}
