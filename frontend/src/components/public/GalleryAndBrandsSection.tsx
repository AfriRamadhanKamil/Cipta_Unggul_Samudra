import { Card } from "@/components/ui/Card";
import { ContentImage } from "@/components/ui/ContentImage";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { SkeletonGrid } from "@/components/ui/Skeleton";
import type { BrandLogoItem, DocumentationItem } from "@/types/content.types";

export function GalleryAndBrandsSection({
  documentations,
  brandLogos,
  documentationLoading,
  documentationError,
  brandLoading,
  brandError,
  onRetryDocumentations,
  onRetryBrands,
}: {
  documentations: DocumentationItem[];
  brandLogos: BrandLogoItem[];
  documentationLoading: boolean;
  documentationError: string | null;
  brandLoading: boolean;
  brandError: string | null;
  onRetryDocumentations: () => void;
  onRetryBrands: () => void;
}) {
  return (
    <section id="galeri" className="scroll-mt-20 bg-surface-muted py-12 sm:py-16 lg:py-20">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:px-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-accent-strong">07 / Dokumentasi Alat</p>
          <h2 className="mt-2 text-2xl font-bold text-brand-primary sm:text-[32px] sm:leading-[1.25]">Dokumentasi alat di lapangan.</h2>
          <p className="mt-3 max-w-2xl text-text-muted">
            Dokumentasi dari halaman Cipta Unggul Samudra. Tanyakan spesifikasi serta unit yang dapat
            dijadwalkan untuk kebutuhan Anda.
          </p>
          <div className="mt-7">
            {documentationError ? (
              <ErrorState message={documentationError} onRetry={onRetryDocumentations} />
            ) : documentationLoading ? (
              <SkeletonGrid />
            ) : documentations.length === 0 ? (
              <EmptyState message="Dokumentasi lapangan akan ditampilkan di sini." />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {documentations.map((item) => (
                  <Card key={item.id} className="overflow-hidden p-0">
                    <ContentImage
                      src={item.image_url}
                      alt={item.title}
                      width={800}
                      height={600}
                      className="h-52 w-full bg-surface-muted object-cover"
                      fallbackLabel="Foto dokumentasi belum tersedia"
                    />
                    <div className="p-5">
                      <h3 className="font-bold text-brand-primary">{item.title}</h3>
                      {item.caption && <p className="mt-2 text-sm text-text-muted">{item.caption}</p>}
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
        <div>
          <div className="mt-6">
            {brandError ? (
              <ErrorState message={brandError} onRetry={onRetryBrands} />
            ) : brandLoading ? (
              <SkeletonGrid count={2} />
            ) : brandLogos.length === 0 ? (
              <EmptyState message="Informasi merek armada akan segera tersedia." />
            ) : (
              <ul className="flex flex-wrap items-center gap-4">
                {brandLogos.map((brand) => (
                  <li key={brand.id} className="grid min-h-24 min-w-36 place-items-center rounded-xl border border-border bg-surface p-4">
                    <ContentImage
                      src={brand.logo_url}
                      alt={`Logo ${brand.brand_name}`}
                      width={128}
                      height={64}
                      className="max-h-12 max-w-32 object-contain"
                      fallbackLabel={brand.brand_name}
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
