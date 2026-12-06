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
  admin_notes: string | null;
  approved_at: string | null;
  created_at: string;
  updated_at: string;
  unit: {
    id: string;
    name: string;
    slug: string;
    category: UnitCategory;
    capacity: string;
  } | null;
  area: { id: string; name: string; slug: string } | null;
  processed_by: { id: string; name: string; email: string } | null;
  answers: OrderAnswerItem[];
}

export interface UpdateOrderStatusPayload {
  status: Exclude<OrderStatus, "PENDING">;
  quoted_price?: number | null;
  dp_amount?: number | null;
  scheduled_date?: string | null;
  admin_notes?: string | null;
}

export interface WaBotStatus {
  connection_status: "CONNECTED" | "CONNECTING" | "DISCONNECTED";
  qr_code: string | null;
  updated_at: string;
}
