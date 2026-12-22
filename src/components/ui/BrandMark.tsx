import { cn } from "@/lib/utils";

interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <path d="M32 6L54 22H38L20 36L10 22L32 6Z" fill="#FAFAFA" />
      <path d="M32 58L10 42H26L44 28L54 42L32 58Z" fill="#A1A1AA" />
      <path d="M20 36L38 22L44 28L26 42L20 36Z" fill="#3F3F46" />
    </svg>
  );
}
