"use client";

import { Button } from "@/components/ui/Button";

export function EmptyState({
  title = "Belum ada data",
  message,
  actionLabel,
  onAction,
}: {
  title?: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="grid justify-items-center gap-3 rounded-xl border border-dashed border-border bg-surface-muted p-8 text-center">
      <h3 className="font-semibold text-brand-primary">{title}</h3>
      <p className="max-w-lg text-sm text-text-muted">{message}</p>
      {actionLabel && onAction && (
        <Button type="button" variant="secondary" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
