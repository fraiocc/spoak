"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/components/ui/Button";

export interface CardProps {
  children: React.ReactNode;
  className?: string;
  glow?: boolean; // hover
  href?: string;
  clickable?: boolean;
  as?: "div" | "section" | "article";
}

export function Card({ children, className, glow = false, href, clickable = false, as: Tag = "div" }: CardProps) {
  const base = cn(
    "relative rounded-[2rem] glass-panel overflow-hidden transition-all duration-500",
    (clickable || href || glow) && "hover:border-primary/30 hover:bg-glass-70 hover:shadow-primary/5",
    (clickable || href) && "cursor-pointer",
    className
  );

  const glowEl = glow && (
    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br from-primary/10 to-transparent pointer-events-none" />
  );

  if (href) {
    return (
      <Link href={href} className={cn(base, "group flex flex-col")}>
        {glowEl}
        {children}
      </Link>
    );
  }

  return (
    <Tag className={cn(base, glow && "group")}>
      {glowEl}
      {children}
    </Tag>
  );
}

export function CardBody({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("relative p-5", className)}>{children}</div>;
}

export interface CardContentProps {
  icon?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  footer?: React.ReactNode;
  iconClassName?: string;
  titleClassName?: string;
  descriptionClassName?: string;
  className?: string;
}

export function CardContent({ icon, title, description, footer, iconClassName, titleClassName, descriptionClassName, className }: CardContentProps) {
  return (
    <div className={cn("relative flex flex-col h-full", className)}>
      {icon && (
        <div className={cn(
          "mb-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-glass-border bg-glass-40 text-zinc-400 group-hover:border-primary/40 group-hover:bg-primary/10 group-hover:text-primary-light transition-all duration-300 shadow-sm",
          iconClassName
        )}>
          {icon}
        </div>
      )}
      {title && (
        <p className={cn("text-base font-bold text-white group-hover:text-primary-light transition-colors duration-200 leading-snug", titleClassName)}>
          {title}
        </p>
      )}
      {description && (
        <p className={cn("mt-1.5 text-sm text-zinc-400 group-hover:text-zinc-300 transition-colors duration-200 leading-relaxed line-clamp-2", descriptionClassName)}>
          {description}
        </p>
      )}
      {footer && <div className="mt-auto pt-4">{footer}</div>}
    </div>
  );
}

export interface SectionCardProps {
  children: React.ReactNode;
  header?: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}

export function SectionCard({ children, header, className, bodyClassName }: SectionCardProps) {
  return (
    <div className={cn("rounded-[2.5rem] glass-panel overflow-hidden", className)}>
      {header && (
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/5 bg-white/[0.02]">
          {header}
        </div>
      )}
      <div className={cn("p-5", bodyClassName)}>
        {children}
      </div>
    </div>
  );
}
