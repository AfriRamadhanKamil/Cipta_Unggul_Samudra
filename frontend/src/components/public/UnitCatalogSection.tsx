"use client";

import { useMemo, useState } from "react";
import { Search, MessageCircle } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ContentImage } from "@/components/ui/ContentImage";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { InputField } from "@/components/ui/InputField";
import { SkeletonGrid } from "@/components/ui/Skeleton";
import { useDebounce } from "@/hooks/useDebounce";
import type { UnitItem, UnitCategory } from "@/types/catalog.types";
import { whatsappUrl } from "@/components/public/whatsapp";

export function UnitCatalogSection({
  units,
  loading,
  error,
  onRetry,
}: {
  units: UnitItem[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}) {
  const [category, setCategory] = useState<UnitCategory | "ALL">("ALL");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const filtered = useMemo(() => {
    const term = debouncedSearch.trim().toLocaleLowerCase("id");
    return units.filter((unit) => {
      const matchesCategory = category === "ALL" || unit.category === category;
      const matchesAvailability = !availableOnly || unit.is_available;
      const matchesSearch =
        !term ||
        `${unit.name} ${unit.capacity} ${unit.description ?? ""}`.toLocaleLowerCase("id").includes(term);
      return matchesCategory && matchesAvailability && matchesSearch;
    });
  }, [availableOnly, category, debouncedSearch, units]);

  return (
    <section id="katalog" className="scroll-mt-20 bg-surface-muted py-16 sm:py-20">
      <div className="mx-auto max-w-screen-xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-status-warning">Armada kami</p>
          <h2 className="mt-2 text-3xl font-extrabold text-brand-primary sm:text-4xl">
            Pilih alat berat untuk kebutuhan Anda
          </h2>
        </div>
        <div className="mt-7 grid gap-4 rounded-xl border border-border bg-surface p-4 md:grid-cols-[1fr_auto_auto] md:items-end">
          <div className="relative">
            <InputField
              label="Cari unit"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Contoh: 25 ton, forklift gudang"
              className="pl-10"
            />
            <Search aria-hidden="true" size={18} className="absolute bottom-3 left-3 text-text-muted" />
          </div>
          <div className="flex flex-wrap gap-2" aria-label="Filter kategori unit">
            {(["ALL", "CRANE", "FORKLIFT"] as const).map((value) => (
              <Button
                key={value}
                type="button"
                variant={category === value ? "primary" : "secondary"}
                onClick={() => setCategory(value)}
              >
                {value === "ALL" ? "Semua" : value}
              </Button>
            ))}
          </div>
          <label className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(event) => setAvailableOnly(event.target.checked)}
              className="size-5 accent-brand-primary"
            />
            Hanya yang tersedia
          </label>
        </div>
        <div className="mt-7">
          {error ? (
            <ErrorState message={error} onRetry={onRetry} />
          ) : loading ? (
            <SkeletonGrid />
          ) : filtered.length === 0 ? (
            <EmptyState
              message="Belum ada unit yang sesuai. Coba ubah pencarian atau filter."
              actionLabel="Reset filter"
              onAction={() => {
                setCategory("ALL");
                setAvailableOnly(false);
                setSearch("");
              }}
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((unit) => (
                <article key={unit.id} className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
                  {unit.image_url ? (
                    <ContentImage
                      src={unit.image_url}
                      alt={`Unit ${unit.name} kapasitas ${unit.capacity}`}
                      width={800}
                      height={600}
                      className="h-52 w-full bg-surface-muted object-cover"
                      fallbackLabel="Foto unit belum tersedia"
                    />
                  ) : (
                    <div className="grid h-52 place-items-center bg-surface-muted text-text-muted">
                      Foto unit segera tersedia
                    </div>
                  )}
                  <div className="grid gap-3 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-text-muted">{unit.category}</p>
                        <h3 className="mt-1 text-xl font-bold text-brand-primary">{unit.name}</h3>
                      </div>
                      <Badge variant={unit.is_available ? "success" : "warning"}>
                        {unit.is_available ? "Tersedia" : "Sedang Disewa"}
                      </Badge>
                    </div>
                    <p className="font-semibold">{unit.capacity}</p>
                    <p className="min-h-12 text-sm leading-6 text-text-muted">
                      {unit.description || "Hubungi kami untuk informasi spesifikasi unit."}
                    </p>
                    <a
                      href={whatsappUrl(`Halo Admin, saya ingin menyewa unit ${unit.name}`)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-brand-primary px-4 font-semibold text-white hover:bg-brand-primary-strong"
                    >
                      <MessageCircle aria-hidden="true" size={18} /> Tanya via WhatsApp
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
