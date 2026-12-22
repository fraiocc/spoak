import type { ToolDef } from "@/lib/tools";
import { cn } from "@/lib/utils";

export function ToolIcon({
  toolKey,
  className = "h-5 w-5",
}: {
  toolKey: ToolDef["key"];
  className?: string;
}) {
  const src = `/icons/${toolKey}.svg`;
  return (
    <span
      aria-hidden="true"
      className={cn("inline-block shrink-0 bg-current", className)}
      style={{
        maskImage: `url(${src})`,
        WebkitMaskImage: `url(${src})`,
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
      }}
    />
  );
}
