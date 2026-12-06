"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { InputField } from "@/components/ui/InputField";
import { SelectField } from "@/components/ui/SelectField";
import { TextareaField } from "@/components/ui/TextareaField";
import type { OrderItem, OrderStatus, UpdateOrderStatusPayload } from "@/types/order.types";

type UpdatableStatus = Exclude<OrderStatus, "PENDING">;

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
  const [status, setStatus] = useState<UpdatableStatus>(
    order.status === "PENDING" ? "APPROVED" : order.status,
  );
  const [quotedPrice, setQuotedPrice] = useState(
    order.quoted_price === null ? "" : String(order.quoted_price),
  );
  const [dpAmount, setDpAmount] = useState(order.dp_amount === null ? "" : String(order.dp_amount));
  const [scheduledDate, setScheduledDate] = useState(
    order.scheduled_date?.slice(0, 10) ?? "",
  );
  const [adminNotes, setAdminNotes] = useState(order.admin_notes ?? "");
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const price = quotedPrice === "" ? undefined : Number(quotedPrice);
    const deposit = dpAmount === "" ? undefined : Number(dpAmount);
    if (price !== undefined && (!Number.isFinite(price) || price < 0)) {
      setError("Harga penawaran harus berupa angka nol atau lebih.");
      return;
    }
    if (deposit !== undefined && (!Number.isFinite(deposit) || deposit < 0)) {
      setError("DP harus berupa angka nol atau lebih.");
      return;
    }
    if (status === "RESCHEDULED" && !scheduledDate) {
      setError("Tanggal jadwal ulang wajib diisi.");
      return;
    }
    setError("");
    const payload: UpdateOrderStatusPayload = {
      status,
      admin_notes: adminNotes.trim() || null,
    };
    if (price !== undefined) payload.quoted_price = price;
    if (deposit !== undefined) payload.dp_amount = deposit;
    if (scheduledDate) payload.scheduled_date = scheduledDate;
    onSubmit(payload);
  }

  return (
    <form className="grid gap-4" onSubmit={submit} noValidate>
      <SelectField label="Tindakan" value={status} onChange={(event) => setStatus(event.target.value as UpdatableStatus)}>
        <option value="APPROVED">Setujui</option>
        <option value="RESCHEDULED">Jadwalkan ulang</option>
        <option value="REJECTED">Tolak</option>
        <option value="COMPLETED">Tandai selesai</option>
      </SelectField>
      <div className="grid gap-4 sm:grid-cols-2">
        <InputField label="Penawaran (Rp)" type="number" min={0} step="1000" value={quotedPrice} onChange={(event) => setQuotedPrice(event.target.value)} />
        <InputField label="DP (Rp)" type="number" min={0} step="1000" value={dpAmount} onChange={(event) => setDpAmount(event.target.value)} />
      </div>
      <InputField label="Jadwal" type="date" value={scheduledDate} onChange={(event) => setScheduledDate(event.target.value)} />
      <TextareaField label="Catatan admin" value={adminNotes} onChange={(event) => setAdminNotes(event.target.value)} />
      {error && <p role="alert" className="text-sm text-status-danger">{error}</p>}
      <div className="flex flex-col-reverse justify-end gap-3 pt-2 sm:flex-row">
        <Button type="button" variant="secondary" onClick={onCancel}>Batal</Button>
        <Button type="submit" isLoading={isSaving}>Lanjutkan</Button>
      </div>
    </form>
  );
}
