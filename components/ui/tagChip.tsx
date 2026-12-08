import React from "react";
import { cn } from "@/lib/utils";

interface TagChipProps {
  name: string;
  color: string;
  className?: string;
}

export default function TagChip({ name, color, className }: TagChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 min-w-0 rounded-full px-2 py-0.5 text-xs font-medium text-foreground",
        className,
      )}
      style={{ backgroundColor: `${color}26` }}
    >
      <span
        className="w-2 h-2 shrink-0 rounded-full"
        style={{ backgroundColor: color }}
      />
      <span className="truncate">{name}</span>
    </span>
  );
}
