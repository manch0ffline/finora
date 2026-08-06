"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/shared/spinner";
import { cn } from "@/lib/utils";

type ButtonProps = React.ComponentProps<typeof Button>;

interface SubmitButtonProps extends ButtonProps {
  pendingLabel?: string;
  idleLabel: React.ReactNode;
}

/**
 * For native <form action={serverAction}> — shows spinner via useFormStatus.
 */
export function SubmitButton({
  pendingLabel,
  idleLabel,
  className,
  disabled,
  ...props
}: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      disabled={disabled || pending}
      className={cn(className)}
      {...props}
    >
      {pending ? (
        <>
          <Spinner size="sm" />
          <span>{pendingLabel ?? "…"}</span>
        </>
      ) : (
        idleLabel
      )}
    </Button>
  );
}
