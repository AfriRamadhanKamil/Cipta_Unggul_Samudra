"use client";

import { useAsyncQuery } from "@/hooks/useAsyncQuery";
import {
  areaService,
  brandLogoService,
  documentationService,
  faqService,
  unitService,
} from "@/services/api.service";
import type { PublicCatalog } from "@/services/public_catalog.service";
import { PublicHeader } from "@/components/public/PublicHeader";
import { HeroSection } from "@/components/public/HeroSection";
import { UnitCatalogSection } from "@/components/public/UnitCatalogSection";
import { JobNeedsSection } from "@/components/public/JobNeedsSection";
import { CoverageAreasSection } from "@/components/public/CoverageAreasSection";
import { CompanyProfileSection } from "@/components/public/CompanyProfileSection";
import { RentalFlowSection } from "@/components/public/RentalFlowSection";
import { GalleryAndBrandsSection } from "@/components/public/GalleryAndBrandsSection";
import { FaqSection } from "@/components/public/FaqSection";
import { PublicFooter } from "@/components/public/PublicFooter";
import { FloatingWaButton } from "@/components/public/FloatingWaButton";

export function PublicHome({ initial }: { initial: PublicCatalog }) {
  const units = useAsyncQuery(
    "public-units",
    async () => (await unitService.list({ page: 1, limit: 100, sort_by: "sort_order", order: "asc" })).items,
    initial.errors.units ? undefined : initial.units,
  );
  const areas = useAsyncQuery(
    "public-areas",
    async () => (await areaService.list({ page: 1, limit: 100, sort_by: "sort_order", order: "asc" })).items,
    initial.errors.areas ? undefined : initial.areas,
  );
  const documentations = useAsyncQuery(
    "public-documentations",
    async () =>
      (await documentationService.listPublic({ page: 1, limit: 100, sort_by: "sort_order", order: "asc" })).items,
    initial.errors.documentations ? undefined : initial.documentations,
  );
  const brandLogos = useAsyncQuery(
    "public-brand-logos",
    async () =>
      (await brandLogoService.listPublic({ page: 1, limit: 100, sort_by: "sort_order", order: "asc" })).items,
    initial.errors.brandLogos ? undefined : initial.brandLogos,
  );
  const faqs = useAsyncQuery(
    "public-faqs",
    async () => (await faqService.listPublic({ page: 1, limit: 100, sort_by: "sort_order", order: "asc" })).items,
    initial.errors.faqs ? undefined : initial.faqs,
  );

  return (
    <>
      <PublicHeader />
      <main>
        <HeroSection />
        <UnitCatalogSection
          units={units.data ?? []}
          loading={units.isLoading}
          error={units.error}
          onRetry={units.refetch}
        />
        <JobNeedsSection />
        <CoverageAreasSection
          areas={areas.data ?? []}
          loading={areas.isLoading}
          error={areas.error}
          onRetry={areas.refetch}
        />
        <CompanyProfileSection />
        <RentalFlowSection />
        <GalleryAndBrandsSection
          documentations={documentations.data ?? []}
          brandLogos={brandLogos.data ?? []}
          documentationLoading={documentations.isLoading}
          documentationError={documentations.error}
          brandLoading={brandLogos.isLoading}
          brandError={brandLogos.error}
          onRetryDocumentations={documentations.refetch}
          onRetryBrands={brandLogos.refetch}
        />
        <FaqSection
          faqs={faqs.data ?? []}
          loading={faqs.isLoading}
          error={faqs.error}
          onRetry={faqs.refetch}
        />
      </main>
      <PublicFooter areas={areas.data ?? []} />
      <FloatingWaButton />
    </>
  );
}
