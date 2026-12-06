import type { ApiSuccessResponse } from "@/types/api.types";
import type { AreaItem, UnitItem } from "@/types/catalog.types";
import type {
  BrandLogoItem,
  DocumentationItem,
  FaqItem,
} from "@/types/content.types";

export interface PublicCatalog {
  units: UnitItem[];
  areas: AreaItem[];
  documentations: DocumentationItem[];
  brandLogos: BrandLogoItem[];
  faqs: FaqItem[];
  errors: Partial<Record<"units" | "areas" | "documentations" | "brandLogos" | "faqs", string>>;
}

type CatalogKey = keyof PublicCatalog["errors"];

const apiBase =
  process.env.BACKEND_INTERNAL_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:5000";

async function loadList<T>(path: string): Promise<T[]> {
  const response = await fetch(`${apiBase}${path}?page=1&limit=100&sort_by=sort_order&order=asc`, {
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Backend mengembalikan status ${response.status}`);
  }
  const body = (await response.json()) as ApiSuccessResponse<T[]>;
  if (!body.success || !Array.isArray(body.data)) {
    throw new Error(body.message || "Format respons backend tidak valid.");
  }
  return body.data;
}

async function safeLoad<T>(
  key: CatalogKey,
  path: string,
): Promise<{ key: CatalogKey; items: T[]; error?: string }> {
  try {
    return { key, items: await loadList<T>(path) };
  } catch (reason: unknown) {
    return {
      key,
      items: [],
      error: reason instanceof Error ? reason.message : "Data gagal dimuat.",
    };
  }
}

export async function getPublicCatalog(): Promise<PublicCatalog> {
  const [units, areas, documentations, brandLogos, faqs] = await Promise.all([
    safeLoad<UnitItem>("units", "/api/v1/units"),
    safeLoad<AreaItem>("areas", "/api/v1/areas"),
    safeLoad<DocumentationItem>("documentations", "/api/v1/documentations"),
    safeLoad<BrandLogoItem>("brandLogos", "/api/v1/brand-logos"),
    safeLoad<FaqItem>("faqs", "/api/v1/faqs"),
  ]);
  const results = [units, areas, documentations, brandLogos, faqs];
  const errors: PublicCatalog["errors"] = {};
  for (const result of results) {
    if (result.error) errors[result.key] = result.error;
  }
  return {
    units: units.items,
    areas: areas.items,
    documentations: documentations.items,
    brandLogos: brandLogos.items,
    faqs: faqs.items,
    errors,
  };
}
