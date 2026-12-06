export interface DocumentationItem {
  id: string;
  title: string;
  caption: string | null;
  image_url: string;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface BrandLogoItem {
  id: string;
  brand_name: string;
  logo_url: string;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface BotQuestionItem {
  id: string;
  step_order: number;
  field_key: string;
  field_label: string;
  question_text: string;
  is_required: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateDocumentationPayload {
  title: string;
  caption?: string | null;
  image_url: string;
  sort_order?: number;
  is_published?: boolean;
}

export interface CreateBrandLogoPayload {
  brand_name: string;
  logo_url: string;
  sort_order?: number;
  is_published?: boolean;
}

export interface CreateFaqPayload {
  question: string;
  answer: string;
  sort_order?: number;
  is_published?: boolean;
}

export interface CreateBotQuestionPayload {
  step_order: number;
  field_key: string;
  field_label: string;
  question_text: string;
  is_required?: boolean;
  is_active?: boolean;
}
