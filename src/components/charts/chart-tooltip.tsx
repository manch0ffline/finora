"use client";

import { cn } from "@/lib/utils";

export interface ChartTooltipItem {
  name: string;
  value: string;
  color?: string;
}

interface ChartTooltipProps {
  active?: boolean;
  label?: string;
  items?: ChartTooltipItem[];
  className?: string;
}

/** Readable, theme-aware tooltip for Recharts */
export function ChartTooltipCard({
  active,
  label,
  items = [],
  className,
}: ChartTooltipProps) {
  if (!active || items.length === 0) return null;

  return (
    <div
      className={cn(
        "min-w-[140px] rounded-xl border border-border bg-popover px-3.5 py-2.5 text-popover-foreground shadow-xl ring-1 ring-foreground/10",
        className
      )}
    >
      {label ? (
        <p className="mb-2 border-b border-border pb-1.5 text-xs font-semibold tracking-wide text-foreground">
          {label}
        </p>
      ) : null}
      <ul className="space-y-1.5">
        {items.map((item) => (
          <li
            key={item.name}
            className="flex items-center justify-between gap-4 text-xs"
          >
            <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
              {item.color ? (
                <span
                  className="size-2.5 shrink-0 rounded-full ring-1 ring-foreground/10"
                  style={{ backgroundColor: item.color }}
                  aria-hidden
                />
              ) : null}
              <span className="truncate">{item.name}</span>
            </span>
            <span className="shrink-0 font-semibold tabular-nums text-foreground">
              {item.value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
