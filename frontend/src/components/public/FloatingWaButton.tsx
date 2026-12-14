"use client";

import { useState } from "react";
import { ClipboardList, MessageCircle } from "lucide-react";
import { useBusinessWhatsappUrl, useRentalInquiry } from "@/components/public/RentalInquiryFlow";

export function FloatingWaButton() {
  const openInquiry = useRentalInquiry();
  const chatUrl = useBusinessWhatsappUrl("Halo Admin, saya ingin konsultasi mengenai referensi proyek sewa alat berat.");
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="fixed bottom-5 right-5 z-20">
      {menuOpen && (
        <div className="mb-3 grid min-w-56 gap-2 rounded-xl border border-border bg-surface p-2 shadow-xl">
          {chatUrl ? (
            <a
              href={chatUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-3 text-sm font-semibold text-text-primary hover:bg-surface-muted"
            >
              <MessageCircle aria-hidden="true" size={18} /> Langsung ke WhatsApp
            </a>
          ) : (
            <span className="px-3 py-2 text-sm text-text-muted">Nomor WhatsApp belum diatur</span>
          )}
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              openInquiry();
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-3 text-left text-sm font-semibold text-text-primary hover:bg-surface-muted"
          >
            <ClipboardList aria-hidden="true" size={18} /> Form pemesanan alat
          </button>
        </div>
      )}
      <button
        type="button"
        aria-label="Pilih cara menghubungi kami"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((current) => !current)}
        className="inline-flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-full bg-whatsapp px-4 font-semibold text-white shadow-lg transition-all duration-200 hover:bg-whatsapp-hover"
      >
        <MessageCircle aria-hidden="true" size={20} />
        <span className="hidden sm:inline">WhatsApp</span>
      </button>
    </div>
  );
}
