"use client";

import { useState } from "react";
import { ClipboardList, Download, Eye, MessageCircle } from "lucide-react";
import { PageHeading } from "@/components/admin/PageHeading";
import { OrderStatusForm } from "@/components/admin/OrderStatusForm";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { InputField } from "@/components/ui/InputField";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { SelectField } from "@/components/ui/SelectField";
import { SkeletonGrid } from "@/components/ui/Skeleton";
import { useAsyncQuery } from "@/hooks/useAsyncQuery";
import { useDebounce } from "@/hooks/useDebounce";
import { getApiErrorMessage } from "@/lib/api_client";
import { useToast } from "@/components/ui/ToastProvider";
import { contactService, orderService } from "@/services/api.service";
import type { OrderItem, OrderStatus, UpdateOrderStatusPayload } from "@/types/order.types";

const pageSize = 10;

const statusNames: Record<OrderStatus, string> = {
  PENDING: "Menunggu",
  APPROVED: "Disetujui",
  REJECTED: "Ditolak",
  RESCHEDULED: "Dijadwalkan ulang",
  COMPLETED: "Selesai",
};

const statusVariants: Record<OrderStatus, BadgeVariant> = {
  PENDING: "warning",
  APPROVED: "success",
  REJECTED: "danger",
  RESCHEDULED: "neutral",
  COMPLETED: "success",
};

function formatDate(value: string): string {
  return new Date(value).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function OrdersPage() {
  const toast = useToast();
  const whatsappNumberQuery = useAsyncQuery(
    "admin-whatsapp-number-orders",
    contactService.getAdminWhatsappNumber,
  );
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"ALL" | OrderStatus>("ALL");
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<OrderItem | null>(null);
  const [actionOrder, setActionOrder] = useState<OrderItem | null>(null);
  const [pendingUpdate, setPendingUpdate] = useState<UpdateOrderStatusPayload | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const debouncedSearch = useDebounce(search);
  const queryKey = `orders:${page}:${status}:${debouncedSearch}`;
  const query = useAsyncQuery(queryKey, () =>
    orderService.list({
      page,
      limit: pageSize,
      search: debouncedSearch.trim() || undefined,
      status: status === "ALL" ? undefined : status,
      sort_by: "created_at",
      order: "desc",
    }),
  );

  async function updateOrder() {
    if (!actionOrder || !pendingUpdate) return;
    setIsSaving(true);
    try {
      const updated = await orderService.updateStatus(actionOrder.id, pendingUpdate);
      toast.success(`Status pesanan ${updated.order_code} diperbarui.`);
      setPendingUpdate(null);
      setActionOrder(null);
      query.refetch();
    } catch (reason: unknown) {
      toast.error(getApiErrorMessage(reason));
      setPendingUpdate(null);
    } finally {
      setIsSaving(false);
    }
  }

  async function exportExcel(openWhatsApp: boolean) {
    let chatWindow: Window | null = null;
    if (openWhatsApp) {
      const operatorNumber = whatsappNumberQuery.data?.whatsapp_number ?? "";
      if (!operatorNumber) {
        toast.error("Nomor WhatsApp operator belum dikonfigurasi.");
        return;
      }
      const message = "Halo operator, saya mengirimkan file rekap pesanan masuk. File Excel akan saya lampirkan setelah terunduh.";
      chatWindow = window.open(
        `https://wa.me/${operatorNumber.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`,
        "_blank",
        "noopener,noreferrer",
      );
    }

    setIsExporting(true);
    try {
      const file = await orderService.exportExcel({
        search: debouncedSearch.trim() || undefined,
        status: status === "ALL" ? undefined : status,
      });
      const objectUrl = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = `pesanan-masuk-${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      toast.success(
        openWhatsApp
          ? "File Excel terunduh. Lampirkan file tersebut di chat WhatsApp yang dibuka."
          : "File Excel pesanan berhasil diunduh.",
      );
    } catch (reason: unknown) {
      chatWindow?.close();
      toast.error(getApiErrorMessage(reason));
    } finally {
      setIsExporting(false);
    }
  }

  const columns: Array<DataTableColumn<OrderItem>> = [
    {
      key: "code",
      header: "Pesanan",
      render: (order) => (
        <div>
          <p className="font-bold text-brand-primary">{order.order_code}</p>
          <p className="mt-1 text-xs text-text-muted">{formatDate(order.created_at)}</p>
        </div>
      ),
    },
    {
      key: "customer",
      header: "Pelanggan",
      render: (order) => (
        <div>
          <p className="font-semibold">{order.customer_name || "Pelanggan"}</p>
          <a className="text-sm text-brand-primary underline" href={`tel:${order.customer_phone}`}>{order.customer_phone}</a>
        </div>
      ),
    },
    {
      key: "unit",
      header: "Kebutuhan",
      render: (order) => (
        <div>
          <p>{order.unit?.name ?? order.requested_category ?? "Belum ditentukan"}</p>
          <p className="text-xs text-text-muted">{order.area?.name ?? "Area belum ditentukan"}</p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (order) => <Badge variant={statusVariants[order.status]}>{statusNames[order.status]}</Badge>,
    },
    {
      key: "actions",
      header: "Aksi",
      render: (order) => (
        <div className="flex flex-wrap gap-1">
          <Button type="button" variant="ghost" aria-label={`Detail ${order.order_code}`} onClick={() => setDetail(order)}>
            <Eye aria-hidden="true" size={17} /> <span className="sr-only">Detail</span>
          </Button>
          {order.status === "PENDING" && (
            <Button type="button" variant="secondary" onClick={() => setActionOrder(order)}>
              <ClipboardList aria-hidden="true" size={17} /> Terima / Tolak
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeading
        title="Pesanan masuk"
        description="Tinjau permintaan pelanggan untuk memperbarui ketersediaan unit."
        action={
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="secondary" isLoading={isExporting} onClick={() => void exportExcel(false)}>
              <Download aria-hidden="true" size={17} /> Download Excel
            </Button>
            <Button type="button" variant="secondary" isLoading={isExporting} onClick={() => void exportExcel(true)}>
              <MessageCircle aria-hidden="true" size={17} /> Excel & WhatsApp
            </Button>
          </div>
        }
      />
      <div className="mb-5 grid gap-4 rounded-xl border border-border bg-surface p-4 md:grid-cols-[1fr_15rem]">
        <InputField
          label="Cari pesanan"
          value={search}
          onChange={(event) => { setSearch(event.target.value); setPage(1); }}
          placeholder="Kode pesanan atau nomor WhatsApp"
        />
        <SelectField label="Status" value={status} onChange={(event) => { setStatus(event.target.value as "ALL" | OrderStatus); setPage(1); }}>
          <option value="ALL">Semua status</option>
          {Object.entries(statusNames).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </SelectField>
      </div>
      {query.error ? (
        <ErrorState message={query.error} onRetry={query.refetch} />
      ) : query.isLoading ? (
        <SkeletonGrid />
      ) : !query.data?.items.length ? (
        <EmptyState message="Tidak ada pesanan untuk filter ini." actionLabel="Bersihkan pencarian" onAction={() => { setSearch(""); setStatus("ALL"); setPage(1); }} />
      ) : (
        <>
          <DataTable columns={columns} rows={query.data.items} getRowKey={(order) => order.id} />
          <div className="mt-5">
            <Pagination page={query.data.meta.page} totalPages={query.data.meta.total_pages} onPageChange={setPage} />
          </div>
        </>
      )}
      <Modal open={detail !== null} title={`Detail ${detail?.order_code ?? "pesanan"}`} onClose={() => setDetail(null)} size="lg">
        {detail && (
          <div className="grid max-h-[70vh] gap-5 overflow-y-auto">
            <dl className="grid gap-3 sm:grid-cols-2">
              <div><dt className="text-xs text-text-muted">Pelanggan</dt><dd className="font-semibold">{detail.customer_name || "—"}</dd></div>
              <div><dt className="text-xs text-text-muted">Nomor WhatsApp</dt><dd>{detail.customer_phone}</dd></div>
              <div><dt className="text-xs text-text-muted">Unit</dt><dd>{detail.unit?.name ?? detail.requested_category ?? "Belum ditentukan"}</dd></div>
              <div><dt className="text-xs text-text-muted">Wilayah</dt><dd>{detail.area?.name ?? "Belum ditentukan"}</dd></div>
              <div><dt className="text-xs text-text-muted">Status</dt><dd><Badge variant={statusVariants[detail.status]}>{statusNames[detail.status]}</Badge></dd></div>
              <div><dt className="text-xs text-text-muted">Jadwal</dt><dd>{detail.scheduled_date ? new Date(detail.scheduled_date).toLocaleDateString("id-ID") : "—"} – {detail.scheduled_end_date ? new Date(detail.scheduled_end_date).toLocaleDateString("id-ID") : "—"}</dd></div>
              <div><dt className="text-xs text-text-muted">Jumlah & durasi</dt><dd>{detail.quantity} unit · {detail.duration_count} {detail.duration_type ?? "periode"}</dd></div>
              <div className="sm:col-span-2"><dt className="text-xs text-text-muted">Lokasi proyek</dt><dd>{detail.project_location || "—"}{detail.distance_km !== null ? ` · ${detail.distance_km} km dari pool` : ""}</dd></div>
              <div><dt className="text-xs text-text-muted">Diproses oleh</dt><dd>{detail.processed_by?.name ?? "Belum diproses"}</dd></div>
              <div className="sm:col-span-2"><dt className="text-xs text-text-muted">Catatan admin</dt><dd>{detail.admin_notes || "—"}</dd></div>
            </dl>
            <div>
              <h3 className="font-bold text-brand-primary">Jawaban pelanggan</h3>
              {detail.answers.length ? (
                <div className="mt-3 grid gap-3">
                  {detail.answers.map((answer) => (
                    <Card key={answer.id} className="p-4">
                      <p className="text-xs font-semibold text-text-muted">{answer.step_order}. {answer.field_label}</p>
                      <p className="mt-1 font-medium">{answer.question_text}</p>
                      <p className="mt-2 text-sm text-text-muted">{answer.answer_text}</p>
                    </Card>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-text-muted">Belum ada jawaban tambahan.</p>
              )}
            </div>
          </div>
        )}
      </Modal>
      <Modal open={actionOrder !== null} title={`Proses ${actionOrder?.order_code ?? "pesanan"}`} onClose={() => { if (!isSaving) setActionOrder(null); }} size="lg">
        {actionOrder && (
          <OrderStatusForm
            key={actionOrder.id}
            order={actionOrder}
            isSaving={isSaving}
            onCancel={() => setActionOrder(null)}
            onSubmit={setPendingUpdate}
          />
        )}
      </Modal>
      <ConfirmDialog
        open={pendingUpdate !== null}
        title="Konfirmasi perubahan status"
        message={`Lanjutkan perubahan pesanan menjadi ${pendingUpdate ? statusNames[pendingUpdate.status] : ""}?`}
        isLoading={isSaving}
        confirmLabel="Konfirmasi"
        confirmVariant="primary"
        onCancel={() => setPendingUpdate(null)}
        onConfirm={() => void updateOrder()}
      />
    </>
  );
}
