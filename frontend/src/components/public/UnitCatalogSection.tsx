"use client";

import { useEffect, useMemo, useState } from "react";
import { MessageCircle, Search } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ContentImage } from "@/components/ui/ContentImage";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { InputField } from "@/components/ui/InputField";
import { SkeletonGrid } from "@/components/ui/Skeleton";
import { useDebounce } from "@/hooks/useDebounce";
import { getApiErrorMessage } from "@/lib/api_client";
import { unitService } from "@/services/api.service";
import type { UnitItem } from "@/types/catalog.types";
import { useRentalInquiry } from "@/components/public/RentalInquiryFlow";

function formatPrice(value: number | null) {
  if (value === null) return "Hubungi admin";
  return `${new Intl.NumberFormat("id-ID").format(value)} / hari`;
}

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
  const openInquiry = useRentalInquiry();
  const [availableOnly, setAvailableOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [availabilityDate, setAvailabilityDate] = useState("");
  const [dateAvailability, setDateAvailability] = useState<{
    date: string;
    units: UnitItem[];
  } | null>(null);
  const [availabilityErrorResult, setAvailabilityErrorResult] = useState<{
    date: string;
    message: string;
  } | null>(null);
  const debouncedSearch = useDebounce(search);
  const dateUnits =
    dateAvailability?.date === availabilityDate ? dateAvailability.units : null;
  const availabilityError =
    availabilityErrorResult?.date === availabilityDate ? availabilityErrorResult.message : null;
  const unitsToDisplay = dateUnits ?? units;
  const filtered = useMemo(() => {
    const term = debouncedSearch.trim().toLocaleLowerCase("id");
    return unitsToDisplay.filter((unit) => {
      const matchesAvailability =
        !availableOnly ||
        (unit.available_quantity === undefined
          ? unit.is_available
          : unit.available_quantity > 0);
      const matchesSearch =
        !term ||
        `${unit.name} ${unit.category_name} ${unit.capacity} ${unit.description ?? ""}`
          .toLocaleLowerCase("id")
          .includes(term);
      return matchesAvailability && matchesSearch;
    });
  }, [availableOnly, debouncedSearch, unitsToDisplay]);

  useEffect(() => {
    if (!availabilityDate) return;
    let active = true;
    unitService
      .availability(availabilityDate, availabilityDate)
      .then((result) => {
        if (active) {
          setDateAvailability({ date: availabilityDate, units: result });
          setAvailabilityErrorResult(null);
        }
      })
      .catch((reason: unknown) => {
        if (active) {
          setAvailabilityErrorResult({
            date: availabilityDate,
            message: getApiErrorMessage(reason),
          });
        }
      });
    return () => {
      active = false;
    };
  }, [availabilityDate]);

  return (
    <section id="katalog" className="scroll-mt-20 bg-surface py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-accent-strong">02 / Pilihan Unit</p>
          <h2 className="mt-2 text-2xl font-bold text-brand-primary sm:text-[32px] sm:leading-[1.25]">
            Pilih alat dari jenis pekerjaannya.
          </h2>
          <p className="mt-3 leading-7 text-text-muted">
            Kebutuhan lifting, bongkar muat, dan pekerjaan indoor memerlukan pertimbangan yang berbeda.
            Mulai dari pilihan berikut, lalu cocokkan spesifikasinya bersama marketing.
          </p>
        </div>
        <div className="mt-7 grid gap-4 rounded-xl border border-border bg-surface p-4 md:grid-cols-[1fr_auto] md:items-end">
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
        <div className="mt-4 grid gap-4 rounded-xl border border-border bg-surface p-4 md:grid-cols-[1fr_auto] md:items-end">
          <InputField
            label="Cek ketersediaan pada tanggal"
            type="date"
            value={availabilityDate}
            onChange={(event) => setAvailabilityDate(event.target.value)}
          />
          <p className="text-sm text-text-muted">
            {availabilityDate
              ? "Jumlah unit yang masih kosong pada tanggal pilihan ditampilkan di setiap kartu."
              : "Pilih tanggal untuk melihat jumlah armada yang kosong."}
          </p>
        </div>
        {availabilityError && <p role="alert" className="mt-3 text-sm text-status-danger">{availabilityError}</p>}
        <div className="mt-7">
          {error ? (
            <ErrorState message={error} onRetry={onRetry} />
          ) : loading ? (
            <SkeletonGrid />
          ) : filtered.length === 0 ? (
            <EmptyState
              message="Belum ada unit yang sesuai atau tersedia pada tanggal pilihan."
              actionLabel="Reset filter"
              onAction={() => {
                setAvailableOnly(false);
                setSearch("");
                setAvailabilityDate("");
              }}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((unit) => {
                const availableQuantity = unit.available_quantity ?? (unit.is_available ? unit.quantity : 0);
                const isAvailable = availableQuantity > 0;
                return (
                  <article key={unit.id} className="flex min-h-full flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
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
                    <div className="flex flex-1 flex-col gap-3 p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-brand-accent-strong">{unit.category_name}</p>
                          <h3 className="mt-1 text-xl font-bold text-brand-primary">{unit.name}</h3>
                        </div>
                        <Badge variant={isAvailable ? "success" : "warning"}>
                          {availabilityDate
                            ? `${availableQuantity} unit kosong`
                            : isAvailable
                              ? `${availableQuantity} unit`
                              : "Tidak tersedia"}
                        </Badge>
                      </div>
                      <p className="w-fit rounded-full bg-brand-accent-soft px-3 py-1 text-xs font-bold text-amber-800">{unit.capacity}</p>
                      <p className="text-sm font-semibold text-brand-primary">{formatPrice(unit.prices.daily)}</p>
                      <p className="min-h-12 flex-1 text-sm leading-6 text-text-muted">
                        {unit.description || "Hubungi kami untuk informasi spesifikasi unit."}
                      </p>
                      <Button type="button" variant="whatsapp" className="mt-auto w-full" onClick={() => openInquiry({ unitId: unit.id })}>
                        <MessageCircle aria-hidden="true" size={18} /> Konsultasi unit
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
