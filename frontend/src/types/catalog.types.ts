export type UnitCategory = string;

export interface UnitCategoryItem {
  id: string;
  code: string;
  name: string;
  sort_order: number;
}

export interface UnitItem {
  id: string;
  name: string;
  slug: string;
  category_id: string;
  category: UnitCategory;
  category_name: string;
  capacity: string;
  capacity_tons: number | null;
  max_lift_height_m: number | null;
  quantity: number;
  available_quantity?: number;
  prices: {
    daily: number | null;
    weekly: number | null;
    monthly: number | null;
    per_job: number | null;
  };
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
  category_id: string;
  capacity: string;
  capacity_tons?: number | null;
  max_lift_height_m?: number | null;
  quantity: number;
  prices: {
    daily: number | null;
    weekly: number | null;
    monthly: number | null;
    per_job: number | null;
  };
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
