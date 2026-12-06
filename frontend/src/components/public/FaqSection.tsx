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

  return (
    <section id="faq" className="scroll-mt-20 py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-status-warning">FAQ</p>
        <h2 className="mt-2 text-3xl font-extrabold text-brand-primary sm:text-4xl">
          Pertanyaan yang sering diajukan
        </h2>
        <div className="mt-7 grid gap-3">
          {error ? (
            <ErrorState message={error} onRetry={onRetry} />
          ) : loading ? (
            <>
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </>
          ) : faqs.length === 0 ? (
            <EmptyState message="Belum ada pertanyaan yang dipublikasikan." />
          ) : (
            faqs.map((faq) => {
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
