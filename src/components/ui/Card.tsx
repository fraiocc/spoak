import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface CardProps {
  className?: string;
  children: ReactNode;
}

export function Card({ className, children }: CardProps) {
  return <div className={cn("ui-card rounded-[26px] p-5", className)}>{children}</div>;
}

interface CardLinkProps extends CardProps {
  href: string;
}

export function CardLink({ href, className, children }: CardLinkProps) {
  return (
    <Link href={href} className={cn("ui-card rounded-[26px] p-5", className)}>
      {children}
    </Link>
  );
}
