import React from "react";
import Link from "next/link";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "primaryNormal" | "secondary" | "violet";
  href?: string;
  className?: string;
  children: React.ReactNode;
}

export function Button({ variant = "primary", href, className, children, ...props }: ButtonProps) {
  const baseStyles = "relative inline-flex items-center justify-center text-sm font-semibold transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c0c0f]";
  
  const variants = {
    primary: "group overflow-hidden rounded-full glass-button border-primary/40 px-8 py-3 text-primary-light hover:border-primary/80 hover:text-white shadow-lg shadow-primary/10",
    primaryNormal: "rounded-full glass-button border-primary/40 px-8 py-3 text-primary-light hover:border-primary/80 hover:text-white",
    secondary: "rounded-full glass-button px-8 py-3 text-zinc-300 hover:border-white/30 hover:text-white",
    violet: "group overflow-hidden rounded-full glass-button border-primary/40 px-8 py-3 text-primary-light hover:border-primary/80 hover:text-white shadow-lg shadow-primary/10",
  };

  const primaryFill = (variant === "primary" || variant === "violet") && (
    <div className="absolute left-1/2 top-[100%] w-[250%] aspect-square -translate-x-1/2 translate-y-[60%] z-0 transition-transform duration-1000 ease-out group-hover:-translate-y-[40%]">
      <div className={`absolute inset-0 rounded-[40%] animate-[spin_10s_linear_infinite] bg-primary/60 blur-md`} />
      <div className={`absolute inset-[-2%] rounded-[45%] animate-[spin_13s_linear_infinite] bg-primary-light/30 blur-sm`} />
      <div className={`absolute inset-[-4%] rounded-[42%] animate-[spin_16s_linear_infinite] bg-primary/20 blur-sm`} />
    </div>
  );

  const mergedClasses = cn(baseStyles, variants[variant], className);

  if (href) {
    return (
      <Link href={href} className={mergedClasses}>
        {primaryFill}
        <span className="relative z-20 flex items-center gap-2">{children}</span>
      </Link>
    );
  }

  return (
    <button className={mergedClasses} {...props}>
      {primaryFill}
      <span className="relative z-20 flex items-center gap-2">{children}</span>
    </button>
  );
}
