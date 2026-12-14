"use client";

import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { SkeletonGrid } from "@/components/ui/Skeleton";
import type { AreaItem } from "@/types/catalog.types";
import { useRentalInquiry } from "@/components/public/RentalInquiryFlow";

export function CoverageAreasSection({
  areas,
  loading,
  error,
  onRetry,
}: {
  areas: AreaItem[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}) {
  const openInquiry = useRentalInquiry();
  const localAreas = areas.filter((area) => area.is_main_coverage);

  return (
    <section id="wilayah" className="scroll-mt-20 bg-surface-muted py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-accent-strong">04 / Area Layanan</p>
        <h2 className="mt-2 text-2xl font-bold text-brand-primary sm:text-[32px] sm:leading-[1.25]">
          Bandung dan wilayah sekitarnya.
        </h2>
        <p className="mt-3 max-w-2xl leading-7 text-text-muted">
          Konsultasikan lokasi pekerjaan di Kota Bandung, Cimahi, Kabupaten Bandung, dan Bandung Barat.
          Titik proyek serta akses kendaraan menjadi dasar pemeriksaan unit dan mobilisasi.
        </p>
        <div className="mt-8">
          {error ? (
            <ErrorState message={error} onRetry={onRetry} />
          ) : loading ? (
            <SkeletonGrid />
          ) : localAreas.length === 0 ? (
            <EmptyState message="Informasi wilayah layanan akan segera tersedia." />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {localAreas.map((area) => (
                <Card key={area.id} className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <MapPin aria-hidden="true" className="shrink-0 text-status-warning" />
                    <h3 className="text-lg font-bold text-brand-primary">{area.name}</h3>
                  </div>
                  <p className="flex-1 text-sm leading-6 text-text-muted">
                    {area.description || "Tanyakan ketersediaan armada untuk area ini."}
                  </p>
                  <Button type="button" variant="secondary" onClick={() => openInquiry({ areaId: area.id })}>
                    Tanya alat untuk area ini
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
