"use client";

import React from "react";
import Link from "next/link";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface CardProps {
  children: React.ReactNode;
  className?: string;
  href?: string;
  clickable?: boolean;
  as?: "div" | "section" | "article";
}

export function Card({
  children,
  className,
  href,
  clickable = false,
  as: Tag = "div",
}: CardProps) {
  const base = twMerge(
    clsx(
      "relative rounded-3xl bg-white/[0.025] hover:bg-white/[0.045] transition-colors duration-150 overflow-hidden",
      (clickable || href) && "cursor-pointer",
      className
    )
  );

  if (href) {
    return (
      <Link href={href} className={twMerge(clsx(base, "group flex flex-col"))}>
        {children}
      </Link>
    );
  }

  return <Tag className={base}>{children}</Tag>;
}

export function CardBody({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={twMerge(clsx("relative p-6", className))}>{children}</div>;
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

export function CardContent({
  icon,
  title,
  description,
  footer,
  iconClassName,
  titleClassName,
  descriptionClassName,
  className,
}: CardContentProps) {
  return (
    <div className={twMerge(clsx("relative flex flex-col h-full", className))}>
      {icon && (
        <div
          className={twMerge(
            clsx(
              "mb-4 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/[0.04] text-zinc-300 group-hover:bg-indigo-500/10 group-hover:text-indigo-400 transition-colors",
              iconClassName
            )
          )}
        >
          {icon}
        </div>
      )}
      {title && (
        <p
          className={twMerge(
            clsx(
              "text-base font-semibold text-white group-hover:text-indigo-300 transition-colors leading-snug",
              titleClassName
            )
          )}
        >
          {title}
        </p>
      )}
      {description && (
        <p
          className={twMerge(
            clsx(
              "mt-1.5 text-sm text-zinc-400 group-hover:text-zinc-300 transition-colors leading-relaxed line-clamp-2",
              descriptionClassName
            )
          )}
        >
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

export function SectionCard({
  children,
  header,
  className,
  bodyClassName,
}: SectionCardProps) {
  return (
    <div className={twMerge(clsx("rounded-3xl bg-white/[0.025] overflow-hidden", className))}>
      {header && (
        <div className="flex items-center justify-between px-6 py-4 bg-white/[0.02] border-b border-white/[0.02]">
          {header}
        </div>
      )}
      <div className={twMerge(clsx("p-6", bodyClassName))}>{children}</div>
    </div>
  );
}

export default Card;
