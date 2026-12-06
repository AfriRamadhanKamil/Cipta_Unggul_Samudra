"use client";

import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";
import { RefreshCw, Smartphone } from "lucide-react";
import Image from "next/image";
import { PageHeading } from "@/components/admin/PageHeading";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAsyncQuery } from "@/hooks/useAsyncQuery";
import { getApiErrorMessage } from "@/lib/api_client";
import { useToast } from "@/components/ui/ToastProvider";
import { waBotService } from "@/services/api.service";
import type { WaBotStatus } from "@/types/order.types";

function statusVariant(status: WaBotStatus["connection_status"]) {
  if (status === "CONNECTED") return "success";
  if (status === "CONNECTING") return "warning";
  return "danger";
}

export default function WaBotPage() {
  const toast = useToast();
  const [isRequesting, setIsRequesting] = useState(false);
  const query = useAsyncQuery("admin-wa-bot-status", waBotService.status);

  async function requestSession() {
    setIsRequesting(true);
    try {
      const session = await waBotService.requestSession();
      query.updateData(() => session);
      toast.success("Permintaan sesi QR diterima.");
    } catch (reason: unknown) {
      toast.error(getApiErrorMessage(reason));
    } finally {
      setIsRequesting(false);
    }
  }

  return (
    <>
      <PageHeading
        title="Koneksi WA Bot"
        description="Pantau status koneksi dan minta sesi QR baru bila diperlukan."
        action={<Button type="button" variant="secondary" isLoading={query.isLoading} onClick={query.refetch}><RefreshCw aria-hidden="true" size={17} /> Refresh status</Button>}
      />
      {query.error ? (
        <ErrorState message={query.error} onRetry={query.refetch} />
      ) : query.isLoading && !query.data ? (
        <Skeleton className="h-64 w-full" />
      ) : query.data ? (
        <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
          <Card className="grid content-start gap-5">
            <div className="flex items-center gap-3">
              <span className="grid size-12 place-items-center rounded-xl bg-surface-muted text-brand-primary">
                <Smartphone aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm text-text-muted">Status koneksi</p>
                <Badge variant={statusVariant(query.data.connection_status)}>{query.data.connection_status}</Badge>
              </div>
            </div>
            <p className="text-sm text-text-muted">
              Terakhir diperbarui: {new Date(query.data.updated_at).toLocaleString("id-ID")}
            </p>
            <Button type="button" isLoading={isRequesting} onClick={() => void requestSession()}>
              Tautkan Ulang / Buat Sesi QR
            </Button>
          </Card>
          <Card className="grid min-h-72 place-items-center text-center">
            {query.data.qr_code ? (
              query.data.qr_code.startsWith("data:image/") ||
              query.data.qr_code.startsWith("http://") ||
              query.data.qr_code.startsWith("https://") ||
              query.data.qr_code.startsWith("/") ? (
                <Image
                  src={query.data.qr_code}
                  alt="QR code untuk menautkan WhatsApp Bot"
                  width={256}
                  height={256}
                  unoptimized
                  className="max-h-64 max-w-full object-contain"
                />
              ) : (
                <div className="grid justify-items-center gap-3">
                  <QRCodeSVG value={query.data.qr_code} size={220} aria-label="QR code WhatsApp Bot" />
                  <p className="text-sm text-text-muted">Pindai QR code dengan WhatsApp.</p>
                </div>
              )
            ) : (
              <EmptyState message="QR code belum tersedia. Buat sesi baru untuk meminta QR code." />
            )}
          </Card>
        </div>
      ) : (
        <EmptyState message="Status koneksi belum tersedia." actionLabel="Coba lagi" onAction={query.refetch} />
      )}
    </>
  );
}
