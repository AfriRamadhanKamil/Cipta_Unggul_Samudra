"use client";

import { Button } from "@/components/ui/Button";

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div role="alert" className="grid justify-items-center gap-3 rounded-xl border border-status-danger/30 bg-status-danger-soft p-8 text-center">
      <p className="font-semibold text-status-danger">Data gagal dimuat</p>
      <p className="max-w-lg text-sm text-text-muted">{message}</p>
      <Button type="button" variant="secondary" onClick={onRetry}>
        Coba Lagi
      </Button>
    </div>
  );
}
