import type { UnitCategory } from "@/types/catalog.types";

export type OrderStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "RESCHEDULED"
  | "COMPLETED";

export interface OrderAnswerItem {
  id: string;
  step_order: number;
  field_label: string;
  question_text: string;
  answer_text: string;
}

export interface OrderItem {
  id: string;
  order_code: string;
  customer_name: string | null;
  customer_phone: string;
  requested_category: UnitCategory | null;
  status: OrderStatus;
  quoted_price: number | null;
  dp_amount: number | null;
  scheduled_date: string | null;
  scheduled_end_date: string | null;
  duration_type: RentalDuration | null;
  duration_count: number;
  quantity: number;
  project_location: string | null;
  project_latitude: number | null;
  project_longitude: number | null;
  distance_km: number | null;
  rental_estimate: number | null;
  towing_estimate: number | null;
  admin_notes: string | null;
  approved_at: string | null;
  created_at: string;
  updated_at: string;
  unit: {
    id: string;
    name: string;
    slug: string;
    category: UnitCategory;
    category_name: string;
    capacity: string;
  } | null;
  area: { id: string; name: string; slug: string } | null;
  processed_by: { id: string; name: string; email: string } | null;
  answers: OrderAnswerItem[];
}

export interface UpdateOrderStatusPayload {
  status: Extract<OrderStatus, "APPROVED" | "REJECTED">;
  quoted_price?: number | null;
  dp_amount?: number | null;
  scheduled_date?: string | null;
  scheduled_end_date?: string | null;
  admin_notes?: string | null;
}

export type RentalDuration = "daily" | "weekly" | "monthly" | "per_job";

export interface CreateOrderPayload {
  customer_name: string;
  customer_phone: string;
  unit_id: string | null;
  area_id: string | null;
  scheduled_date: string;
  scheduled_end_date: string;
  duration_type: RentalDuration;
  duration_count: number;
  quantity: number;
  project_location: string;
  project_latitude: number | null;
  project_longitude: number | null;
  distance_km: number | null;
  rental_estimate?: number | null;
  towing_estimate?: number | null;
  answers: Array<{
    step_order: number;
    field_label_snapshot: string;
    question_text_snapshot: string;
    answer_text: string;
  }>;
}
