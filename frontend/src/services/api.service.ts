import { apiClient } from "@/lib/api_client";
import type {
  ApiSuccessResponse,
  ListQueryParams,
  ListResult,
} from "@/types/api.types";
import type {
  AreaItem,
  CreateAreaPayload,
  CreateUnitPayload,
  UnitCategoryItem,
  UnitItem,
} from "@/types/catalog.types";
import type {
  BrandLogoItem,
  CreateBrandLogoPayload,
  CreateDocumentationPayload,
  CreateFaqPayload,
  DocumentationItem,
  FaqItem,
} from "@/types/content.types";
import type {
  OrderItem,
  OrderStatus,
  UpdateOrderStatusPayload,
} from "@/types/order.types";
import type {
  CreateOrderPayload,
} from "@/types/order.types";

function toListResult<T>(response: ApiSuccessResponse<T[]>): ListResult<T> {
  return {
    items: response.data,
    meta: response.meta ?? { page: 1, limit: response.data.length, total: response.data.length, total_pages: 1 },
  };
}

async function getList<T>(path: string, params: object = {}) {
  const { data } = await apiClient.get<ApiSuccessResponse<T[]>>(path, { params });
  return toListResult(data);
}

async function getData<T>(path: string) {
  const { data } = await apiClient.get<ApiSuccessResponse<T>>(path);
  return data.data;
}

async function postData<TPayload, TResult>(path: string, payload: TPayload) {
  const { data } = await apiClient.post<ApiSuccessResponse<TResult>>(path, payload);
  return data.data;
}

async function putData<TPayload, TResult>(path: string, payload: TPayload) {
  const { data } = await apiClient.put<ApiSuccessResponse<TResult>>(path, payload);
  return data.data;
}

async function patchData<TPayload, TResult>(path: string, payload: TPayload) {
  const { data } = await apiClient.patch<ApiSuccessResponse<TResult>>(path, payload);
  return data.data;
}

async function deleteData(path: string): Promise<void> {
  await apiClient.delete(path);
}

export const unitService = {
  list: (params: ListQueryParams & { category?: string; is_available?: string }) =>
    getList<UnitItem>("/api/v1/units", params),
  listAdmin: (params: ListQueryParams & { category?: string; is_available?: string }) =>
    getList<UnitItem>("/api/v1/admin/units", params),
  availability: (start_date: string, end_date: string) =>
    getData<UnitItem[]>(
      `/api/v1/units/availability?start_date=${encodeURIComponent(start_date)}&end_date=${encodeURIComponent(end_date)}`,
    ),
  create: (payload: CreateUnitPayload) =>
    postData<CreateUnitPayload, UnitItem>("/api/v1/admin/units", payload),
  update: (id: string, payload: Partial<CreateUnitPayload>) =>
    putData<Partial<CreateUnitPayload>, UnitItem>(`/api/v1/admin/units/${id}`, payload),
  updateAvailability: (id: string, is_available: boolean) =>
    patchData<{ is_available: boolean }, UnitItem>(
      `/api/v1/admin/units/${id}/availability`,
      { is_available },
    ),
  remove: (id: string) => deleteData(`/api/v1/admin/units/${id}`),
};

export const unitCategoryService = {
  list: () => getData<UnitCategoryItem[]>("/api/v1/unit-categories"),
  listAdmin: () => getData<UnitCategoryItem[]>("/api/v1/admin/unit-categories"),
  create: (name: string) =>
    postData<{ name: string }, UnitCategoryItem>("/api/v1/admin/unit-categories", { name }),
};

export const contactService = {
  getPublicWhatsappNumber: () =>
    getData<{ whatsapp_number: string | null }>("/api/v1/contact/whatsapp-number"),
  getAdminWhatsappNumber: () =>
    getData<{ whatsapp_number: string | null }>("/api/v1/admin/contact/whatsapp-number"),
  updateWhatsappNumber: (whatsapp_number: string) =>
    putData<{ whatsapp_number: string }, { whatsapp_number: string }>(
      "/api/v1/admin/contact/whatsapp-number",
      { whatsapp_number },
    ),
};

export const areaService = {
  list: (params: ListQueryParams & { is_main_coverage?: string }) =>
    getList<AreaItem>("/api/v1/areas", params),
  listAdmin: (params: ListQueryParams & { is_main_coverage?: string }) =>
    getList<AreaItem>("/api/v1/admin/areas", params),
  create: (payload: CreateAreaPayload) =>
    postData<CreateAreaPayload, AreaItem>("/api/v1/admin/areas", payload),
  update: (id: string, payload: Partial<CreateAreaPayload>) =>
    putData<Partial<CreateAreaPayload>, AreaItem>(`/api/v1/admin/areas/${id}`, payload),
  remove: (id: string) => deleteData(`/api/v1/admin/areas/${id}`),
};

export const documentationService = {
  list: (params: ListQueryParams = {}) =>
    getList<DocumentationItem>("/api/v1/admin/documentations", params),
  listPublic: (params: ListQueryParams = {}) =>
    getList<DocumentationItem>("/api/v1/documentations", params),
  create: (payload: CreateDocumentationPayload) =>
    postData<CreateDocumentationPayload, DocumentationItem>(
      "/api/v1/admin/documentations",
      payload,
    ),
  update: (id: string, payload: Partial<CreateDocumentationPayload>) =>
    putData<Partial<CreateDocumentationPayload>, DocumentationItem>(
      `/api/v1/admin/documentations/${id}`,
      payload,
    ),
  remove: (id: string) => deleteData(`/api/v1/admin/documentations/${id}`),
};

export const brandLogoService = {
  list: (params: ListQueryParams = {}) =>
    getList<BrandLogoItem>("/api/v1/admin/brand-logos", params),
  listPublic: (params: ListQueryParams = {}) =>
    getList<BrandLogoItem>("/api/v1/brand-logos", params),
  create: (payload: CreateBrandLogoPayload) =>
    postData<CreateBrandLogoPayload, BrandLogoItem>("/api/v1/admin/brand-logos", payload),
  update: (id: string, payload: Partial<CreateBrandLogoPayload>) =>
    putData<Partial<CreateBrandLogoPayload>, BrandLogoItem>(
      `/api/v1/admin/brand-logos/${id}`,
      payload,
    ),
  remove: (id: string) => deleteData(`/api/v1/admin/brand-logos/${id}`),
};

export const faqService = {
  list: (params: ListQueryParams = {}) => getList<FaqItem>("/api/v1/admin/faqs", params),
  listPublic: (params: ListQueryParams = {}) =>
    getList<FaqItem>("/api/v1/faqs", params),
  create: (payload: CreateFaqPayload) =>
    postData<CreateFaqPayload, FaqItem>("/api/v1/admin/faqs", payload),
  update: (id: string, payload: Partial<CreateFaqPayload>) =>
    putData<Partial<CreateFaqPayload>, FaqItem>(`/api/v1/admin/faqs/${id}`, payload),
  remove: (id: string) => deleteData(`/api/v1/admin/faqs/${id}`),
};

export const orderService = {
  list: (params: ListQueryParams & { status?: OrderStatus } = {}) =>
    getList<OrderItem>("/api/v1/admin/orders", params),
  get: (id: string) => getData<OrderItem>(`/api/v1/admin/orders/${id}`),
  updateStatus: (id: string, payload: UpdateOrderStatusPayload) =>
    patchData<UpdateOrderStatusPayload, OrderItem>(
      `/api/v1/admin/orders/${id}/status`,
      payload,
    ),
  createPublic: async (payload: CreateOrderPayload, idempotencyKey: string) => {
    const { data } = await apiClient.post<ApiSuccessResponse<OrderItem>>(
      "/api/v1/orders",
      payload,
      { headers: { "Idempotency-Key": idempotencyKey } },
    );
    return data.data;
  },
  async exportExcel(params: ListQueryParams & { status?: OrderStatus } = {}) {
    const response = await apiClient.get<Blob>("/api/v1/admin/orders/export", {
      params,
      responseType: "blob",
    });
    return response.data;
  },
};

export async function uploadImage(file: File, folder: "units" | "documentations" | "brands") {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await apiClient.post<
    ApiSuccessResponse<{ url: string; mime: string; size: number }>
  >(`/api/v1/admin/uploads?folder=${folder}`, formData);
  return data.data;
}
