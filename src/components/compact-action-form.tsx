"use client";

import {
  ActionMessage,
  Button,
  secondaryButtonClass,
} from "@/components/ui";
import { EMPTY_ACTION_STATE, type ActionState } from "@/lib/action-state";
import { useActionState, type ComponentProps, type ReactNode } from "react";

type CompactActionFormProps = {
  action: (formData: FormData) => Promise<ActionState>;
  submitLabel: ReactNode;
  children?: ReactNode;
  className?: string;
  buttonClassName?: string;
  pendingLabel?: string;
  variant?: ComponentProps<typeof Button>["variant"];
  size?: ComponentProps<typeof Button>["size"];
  disabled?: boolean;
};

export function CompactActionForm({
  action,
  submitLabel,
  children,
  className,
  buttonClassName,
  pendingLabel = "Memproses...",
  variant = "outline",
  size = "sm",
  disabled,
}: CompactActionFormProps) {
  const [state, formAction, pending] = useActionState(
    (_prevState: ActionState, formData: FormData) => action(formData),
    EMPTY_ACTION_STATE,
  );
  const resolvedButtonClassName =
    buttonClassName ?? (variant === "outline" ? secondaryButtonClass : undefined);

  return (
    <div className="space-y-1">
      <form action={formAction} className={className}>
        {children}
        <Button
          type="submit"
          variant={variant}
          size={size}
          className={resolvedButtonClassName}
          disabled={disabled || pending}
        >
          {pending ? pendingLabel : submitLabel}
        </Button>
      </form>
      <ActionMessage state={state} />
    </div>
  );
}
