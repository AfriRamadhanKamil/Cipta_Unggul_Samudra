import { ArrowUpRight, MapPin } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { SkeletonGrid } from "@/components/ui/Skeleton";
import type { AreaItem } from "@/types/catalog.types";
import { whatsappUrl } from "@/components/public/whatsapp";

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
  const localAreas = areas.filter((area) => area.is_main_coverage);

  return (
    <section id="wilayah" className="scroll-mt-20 bg-surface-muted py-16 sm:py-20">
      <div className="mx-auto max-w-screen-xl px-4 sm:px-6">
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-status-warning">Jangkauan kami</p>
        <h2 className="mt-2 text-3xl font-extrabold text-brand-primary sm:text-4xl">
          Melayani Bandung Raya
        </h2>
        <p className="mt-3 max-w-2xl leading-7 text-text-muted">
          Armada kami menjangkau area proyek di Bandung dan sekitarnya. Hubungi admin untuk
          memastikan ketersediaan unit dan jadwal.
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
                  <a
                    href={whatsappUrl(`Halo Admin, saya butuh sewa alat untuk area proyek di ${area.name}`)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-border px-4 font-semibold text-brand-primary hover:bg-surface-muted"
                  >
                    Konsultasi area <ArrowUpRight aria-hidden="true" size={17} />
                  </a>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
