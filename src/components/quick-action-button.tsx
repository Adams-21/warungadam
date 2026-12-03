"use client";

import { useActionState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button, quickActionButtonClass } from "@/components/ui";
import { EMPTY_ACTION_STATE, type ActionState } from "@/lib/action-state";

export function QuickActionButton({
  action,
  hiddenFields,
  label,
  pendingLabel = "Memproses...",
  icon,
  className = quickActionButtonClass,
}: {
  action: (prevState: ActionState, formData: FormData) => Promise<ActionState>;
  hiddenFields: Record<string, string>;
  label: string;
  pendingLabel?: string;
  icon?: ReactNode;
  className?: string;
}) {
  const [, formAction, pending] = useActionState(
    async (prevState: ActionState, formData: FormData): Promise<ActionState> => {
      const result = await action(prevState, formData);
      if (result.error) {
        toast.error(result.error);
      } else if (result.success) {
        toast.success(result.success);
      }
      return result;
    },
    EMPTY_ACTION_STATE,
  );

  return (
    <form action={formAction}>
      {Object.entries(hiddenFields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <Button
        type="submit"
        variant="outline"
        size="sm"
        disabled={pending}
        className={className}
      >
        {icon}
        <span>{pending ? pendingLabel : label}</span>
      </Button>
    </form>
  );
}
