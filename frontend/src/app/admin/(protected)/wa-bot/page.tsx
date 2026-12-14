"use client";

import { useState, type FormEvent } from "react";
import { ExternalLink, Phone } from "lucide-react";
import { PageHeading } from "@/components/admin/PageHeading";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { InputField } from "@/components/ui/InputField";
import { useAsyncQuery } from "@/hooks/useAsyncQuery";
import { getApiErrorMessage } from "@/lib/api_client";
import { contactService } from "@/services/api.service";
import { useToast } from "@/components/ui/ToastProvider";

export default function WhatsAppContactPage() {
  const toast = useToast();
  const query = useAsyncQuery("admin-whatsapp-number", contactService.getAdminWhatsappNumber);
  const [whatsappNumber, setWhatsappNumber] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const number = whatsappNumber ?? query.data?.whatsapp_number ?? "";
  const chatUrl = number ? `https://wa.me/${number.replace(/\D/g, "")}` : null;

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    try {
      const updated = await contactService.updateWhatsappNumber(number);
      setWhatsappNumber(updated.whatsapp_number);
      query.refetch();
      toast.success("Nomor WhatsApp berhasil diperbarui.");
    } catch (reason: unknown) {
      toast.error(getApiErrorMessage(reason));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <PageHeading
        title="Nomor WhatsApp"
        description="Ubah nomor WhatsApp yang digunakan pelanggan untuk menghubungi bisnis."
      />
      <Card className="grid max-w-2xl gap-5">
        <form className="grid gap-4" onSubmit={(event) => void save(event)}>
          <div className="flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-xl bg-surface-muted text-brand-primary">
            <Phone aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm text-text-muted">Nomor WhatsApp bisnis</p>
            <p className="font-semibold">{query.isLoading && !query.data ? "Memuat nomor..." : number || "Belum dikonfigurasi"}</p>
          </div>
          </div>
          <InputField
            label="Nomor WhatsApp bisnis"
            type="tel"
            required
            autoComplete="tel"
            placeholder="Contoh: 6281234567890"
            value={number}
            onChange={(event) => setWhatsappNumber(event.target.value)}
          />
          {query.error && <p role="alert" className="text-sm text-status-danger">{query.error}</p>}
          <Button type="submit" isLoading={isSaving}>Simpan nomor</Button>
        </form>
        {chatUrl && (
          <Button type="button" variant="secondary" onClick={() => window.open(chatUrl, "_blank", "noopener,noreferrer")}>
            Buka chat <ExternalLink aria-hidden="true" size={17} />
          </Button>
        )}
      </Card>
    </>
  );
}
