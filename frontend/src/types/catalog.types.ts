export type UnitCategory = "CRANE" | "FORKLIFT";

export interface UnitItem {
  id: string;
  name: string;
  slug: string;
  category: UnitCategory;
  capacity: string;
  description: string | null;
  image_url: string | null;
  is_available: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface CreateUnitPayload {
  name: string;
  slug?: string;
  category: UnitCategory;
  capacity: string;
  description?: string | null;
  image_url?: string | null;
  is_available?: boolean;
  sort_order?: number;
}

export interface AreaItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  is_main_coverage: boolean;
  external_url: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface CreateAreaPayload {
  name: string;
  slug?: string;
  description?: string | null;
  is_main_coverage?: boolean;
  external_url?: string | null;
  sort_order?: number;
}
