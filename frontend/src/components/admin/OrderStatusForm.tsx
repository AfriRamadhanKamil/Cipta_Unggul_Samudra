"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { SelectField } from "@/components/ui/SelectField";
import { TextareaField } from "@/components/ui/TextareaField";
import type { OrderItem, UpdateOrderStatusPayload } from "@/types/order.types";

type DecisionStatus = "APPROVED" | "REJECTED";

export function OrderStatusForm({
  order,
  isSaving,
  onCancel,
  onSubmit,
}: {
  order: OrderItem;
  isSaving: boolean;
  onCancel: () => void;
  onSubmit: (payload: UpdateOrderStatusPayload) => void;
}) {
  const [status, setStatus] = useState<DecisionStatus>("APPROVED");
  const [adminNotes, setAdminNotes] = useState(order.admin_notes ?? "");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit({
      status,
      admin_notes: adminNotes.trim() || null,
    });
  }

  return (
    <form className="grid gap-4" onSubmit={submit} noValidate>
      <SelectField label="Tindakan" value={status} onChange={(event) => setStatus(event.target.value as DecisionStatus)}>
        <option value="REJECTED">Tolak</option>
        <option value="APPROVED">Terima dan reservasi unit</option>
      </SelectField>
      <TextareaField label="Catatan admin" value={adminNotes} onChange={(event) => setAdminNotes(event.target.value)} />
      <div className="flex flex-col-reverse justify-end gap-3 pt-2 sm:flex-row">
        <Button type="button" variant="secondary" onClick={onCancel}>Batal</Button>
        <Button type="submit" isLoading={isSaving}>Lanjutkan</Button>
      </div>
    </form>
  );
}
