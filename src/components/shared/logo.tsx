import Link from "next/link";
import { Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  showText?: boolean;
  href?: string | null;
}

export function Logo({ className, showText = true, href = "/" }: LogoProps) {
  const content = (
    <>
      <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        <Wallet className="size-4" aria-hidden />
      </span>
      {showText ? (
        <span className="text-lg font-semibold tracking-tight">Finora</span>
      ) : null}
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={cn("inline-flex items-center gap-2.5", className)}
        aria-label="Finora home"
      >
        {content}
      </Link>
    );
  }

  return (
    <div className={cn("flex items-center gap-2.5", className)}>{content}</div>
  );
}
