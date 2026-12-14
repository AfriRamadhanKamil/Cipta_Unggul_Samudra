"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import type { FaqItem } from "@/types/content.types";

export function FaqSection({
  faqs,
  loading,
  error,
  onRetry,
}: {
  faqs: FaqItem[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const referenceFaqs: FaqItem[] = [
    {
      id: "alat",
      question: "Alat apa saja yang dapat dikonsultasikan?",
      answer: "Forklift, mobile crane, foco crane, dan forklift elektrik. Untuk forklift, informasi pada situs mencantumkan rentang 3–15 ton. Tonase crane, kapasitas forklift elektrik, spesifikasi, serta jadwal unit perlu dikonfirmasi kepada Pak Fajar sesuai pekerjaan.",
    } as FaqItem,
    {
      id: "bandung",
      question: "Apakah melayani Bandung dan sekitarnya?",
      answer: "Sampaikan titik proyek di Kota Bandung, Cimahi, Kabupaten Bandung, atau Bandung Barat. Pak Fajar memeriksa akses, kebutuhan alat, rute mobilisasi, serta jadwal. Ketersediaan unit dan penawaran dikonfirmasi sesuai lokasi dan lingkup pekerjaan.",
    } as FaqItem,
    {
      id: "kapasitas",
      question: "Bagaimana menentukan kapasitas alat yang sesuai?",
      answer: "Jelaskan berat serta dimensi beban, tinggi penempatan, dan kondisi area kerja. Untuk crane, sertakan radius angkat dan area tumpuan. Kapasitas kerja ditentukan berdasarkan spesifikasi serta konfigurasi unit, bukan hanya tonase nominal.",
    } as FaqItem,
    {
      id: "harga",
      question: "Bagaimana meminta harga sewa crane dan forklift Bandung?",
      answer: "Harga sewa crane dan forklift Bandung diperiksa berdasarkan jenis unit, kapasitas kerja, durasi, lokasi, dan kebutuhan mobilisasi. Isi form dengan kebutuhan proyek, lalu lanjutkan ke WhatsApp agar Pak Fajar dapat memeriksa unit dan menyusun penawaran.",
    } as FaqItem,
    {
      id: "biaya",
      question: "Apakah operator, bahan bakar, dan mobilisasi sudah termasuk?",
      answer: "Minta rincian operator, bahan bakar, mobilisasi, lembur, rigging atau attachment, serta pajak dalam penawaran. Pastikan kebutuhan dokumen operator dan unit dibahas sebelum pekerjaan disepakati.",
    } as FaqItem,
  ];
  const displayedFaqs = faqs.length > 0 ? faqs : referenceFaqs;

  return (
    <section id="faq" className="scroll-mt-20 bg-surface py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-accent-strong">08 / Pertanyaan Umum</p>
        <h2 className="mt-2 text-2xl font-bold text-brand-primary sm:text-[32px] sm:leading-[1.25]">
          Sebelum menyewa alat.
        </h2>
        <div className="mt-7 grid gap-3">
          {error ? (
            <ErrorState message={error} onRetry={onRetry} />
          ) : loading ? (
            <>
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </>
          ) : displayedFaqs.length === 0 ? (
            <EmptyState message="Belum ada pertanyaan yang dipublikasikan." />
          ) : (
            displayedFaqs.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <article key={faq.id} className="rounded-xl border border-border">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`faq-answer-${faq.id}`}
                      onClick={() => setOpenId(isOpen ? null : faq.id)}
                      className="flex min-h-14 w-full items-center justify-between gap-4 p-4 text-left font-semibold text-brand-primary"
                    >
                      {faq.question}
                      <ChevronDown aria-hidden="true" className={`shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                    </button>
                  </h3>
                  {isOpen && (
                    <p id={`faq-answer-${faq.id}`} className="border-t border-border px-4 py-4 leading-7 text-text-muted">
                      {faq.answer}
                    </p>
                  )}
                </article>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
