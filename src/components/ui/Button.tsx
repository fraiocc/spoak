"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary";
type Size = "sm" | "md" | "lg";

const VARIANT_CLASS: Record<Variant, string> = {
  primary: "ui-button-primary",
  secondary: "ui-button text-[var(--label)]",
};

const SIZE_CLASS: Record<Size, string> = {
  sm: "h-9 px-4 text-[13px]",
  md: "h-11 px-6 text-[14px]",
  lg: "h-12 px-8 text-[15px]",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export function Button({
  variant = "secondary",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-full font-semibold cursor-pointer active:scale-[0.96]",
        VARIANT_CLASS[variant],
        SIZE_CLASS[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

interface ButtonLinkProps {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}

export function ButtonLink({
  href,
  variant = "secondary",
  size = "lg",
  className,
  children,
}: ButtonLinkProps) {
  return (
    <motion.div whileTap={{ scale: 0.96 }}>
      <Link
        href={href}
        className={cn(
          "inline-flex items-center justify-center rounded-full font-semibold",
          VARIANT_CLASS[variant],
          SIZE_CLASS[size],
          className
        )}
      >
        {children}
      </Link>
    </motion.div>
  );
}
