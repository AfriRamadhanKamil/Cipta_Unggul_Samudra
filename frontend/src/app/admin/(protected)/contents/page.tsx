"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { ContentImage } from "@/components/ui/ContentImage";
import {
  BrandLogoForm,
  DocumentationForm,
} from "@/components/admin/ContentForms";
import { PageHeading } from "@/components/admin/PageHeading";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { SkeletonGrid } from "@/components/ui/Skeleton";
import { useAsyncQuery } from "@/hooks/useAsyncQuery";
import { getApiErrorMessage } from "@/lib/api_client";
import {
  brandLogoService,
  documentationService,
  uploadImage,
} from "@/services/api.service";
import type {
  BrandLogoItem,
  CreateBrandLogoPayload,
  CreateDocumentationPayload,
  DocumentationItem,
} from "@/types/content.types";
import { useToast } from "@/components/ui/ToastProvider";

type Editor =
  | { kind: "documentation"; item: DocumentationItem | null }
  | { kind: "brand"; item: BrandLogoItem | null }
  | null;
type PendingDelete =
  | { kind: "documentation"; id: string; label: string }
  | { kind: "brand"; id: string; label: string }
  | null;
const pageSize = 10;

export default function ContentsPage() {
  const toast = useToast();
  const [tab, setTab] = useState<"documentation" | "brand">("documentation");
  const [page, setPage] = useState(1);
  const [editor, setEditor] = useState<Editor>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const documentationQuery = useAsyncQuery(
    `admin-documentations:${page}`,
    () => documentationService.list({ page, limit: pageSize, sort_by: "sort_order", order: "asc" }),
  );
  const brandQuery = useAsyncQuery(
    `admin-brand-logos:${page}`,
    () => brandLogoService.list({ page, limit: pageSize, sort_by: "sort_order", order: "asc" }),
  );
  const activeQuery = tab === "documentation" ? documentationQuery : brandQuery;

  async function saveDocumentation(payload: CreateDocumentationPayload, file: File | null) {
    setIsSaving(true);
    try {
      const upload = file ? await uploadImage(file, "documentations") : null;
      const data = upload ? { ...payload, image_url: upload.url } : payload;
      if (editor?.kind === "documentation" && editor.item) {
        await documentationService.update(editor.item.id, data);
        toast.success("Dokumentasi berhasil diperbarui.");
      } else {
        await documentationService.create(data);
        toast.success("Dokumentasi berhasil ditambahkan.");
      }
      setEditor(null);
      documentationQuery.refetch();
    } catch (reason: unknown) {
      toast.error(getApiErrorMessage(reason));
    } finally {
      setIsSaving(false);
    }
  }

  async function saveBrand(payload: CreateBrandLogoPayload, file: File | null) {
    setIsSaving(true);
    try {
      const upload = file ? await uploadImage(file, "brands") : null;
      const data = upload ? { ...payload, logo_url: upload.url } : payload;
      if (editor?.kind === "brand" && editor.item) {
        await brandLogoService.update(editor.item.id, data);
        toast.success("Logo merek berhasil diperbarui.");
      } else {
        await brandLogoService.create(data);
        toast.success("Logo merek berhasil ditambahkan.");
      }
      setEditor(null);
      brandQuery.refetch();
    } catch (reason: unknown) {
      toast.error(getApiErrorMessage(reason));
    } finally {
      setIsSaving(false);
    }
  }

  async function togglePublished(
    kind: "documentation" | "brand",
    item: DocumentationItem | BrandLogoItem,
  ) {
    try {
      if (kind === "documentation") {
        const doc = item as DocumentationItem;
        await documentationService.update(doc.id, { is_published: !doc.is_published });
        documentationQuery.refetch();
      } else {
        const brand = item as BrandLogoItem;
        await brandLogoService.update(brand.id, { is_published: !brand.is_published });
        brandQuery.refetch();
      }
      toast.success("Status publikasi diperbarui.");
    } catch (reason: unknown) {
      toast.error(getApiErrorMessage(reason));
    }
  }

  async function deleteItem() {
    if (!pendingDelete) return;
    setIsDeleting(true);
    try {
      if (pendingDelete.kind === "documentation") {
        await documentationService.remove(pendingDelete.id);
        documentationQuery.refetch();
      } else {
        await brandLogoService.remove(pendingDelete.id);
        brandQuery.refetch();
      }
      toast.success("Konten berhasil dihapus.");
      setPendingDelete(null);
    } catch (reason: unknown) {
      toast.error(getApiErrorMessage(reason));
    } finally {
      setIsDeleting(false);
    }
  }

  const documentColumns: Array<DataTableColumn<DocumentationItem>> = [
    { key: "title", header: "Dokumentasi", render: (item) => <div className="flex items-center gap-3"><ContentImage src={item.image_url} alt="" width={56} height={56} className="size-14 rounded-lg object-cover" fallbackLabel="Foto belum tersedia" /><div><p className="font-semibold text-brand-primary">{item.title}</p><p className="text-xs text-text-muted">{item.caption}</p></div></div> },
    { key: "published", header: "Publikasi", render: (item) => <Button type="button" variant="ghost" onClick={() => void togglePublished("documentation", item)}><Badge variant={item.is_published ? "success" : "neutral"}>{item.is_published ? "Terbit" : "Draft"}</Badge></Button> },
    { key: "actions", header: "Aksi", render: (item) => <div className="flex gap-1"><Button type="button" variant="ghost" aria-label={`Edit ${item.title}`} onClick={() => setEditor({ kind: "documentation", item })}><Pencil aria-hidden="true" size={17} /></Button><Button type="button" variant="ghost" aria-label={`Hapus ${item.title}`} onClick={() => setPendingDelete({ kind: "documentation", id: item.id, label: item.title })}><Trash2 aria-hidden="true" size={17} /></Button></div> },
  ];
  const brandColumns: Array<DataTableColumn<BrandLogoItem>> = [
    { key: "brand", header: "Logo merek", render: (item) => <div className="flex items-center gap-3"><ContentImage src={item.logo_url} alt={`Logo ${item.brand_name}`} width={80} height={48} className="h-12 w-20 object-contain" fallbackLabel={item.brand_name} /><p className="font-semibold text-brand-primary">{item.brand_name}</p></div> },
    { key: "published", header: "Publikasi", render: (item) => <Button type="button" variant="ghost" onClick={() => void togglePublished("brand", item)}><Badge variant={item.is_published ? "success" : "neutral"}>{item.is_published ? "Terbit" : "Draft"}</Badge></Button> },
    { key: "actions", header: "Aksi", render: (item) => <div className="flex gap-1"><Button type="button" variant="ghost" aria-label={`Edit ${item.brand_name}`} onClick={() => setEditor({ kind: "brand", item })}><Pencil aria-hidden="true" size={17} /></Button><Button type="button" variant="ghost" aria-label={`Hapus ${item.brand_name}`} onClick={() => setPendingDelete({ kind: "brand", id: item.id, label: item.brand_name })}><Trash2 aria-hidden="true" size={17} /></Button></div> },
  ];

  return (
    <>
      <PageHeading
        title="Dokumentasi & logo"
        description="Kelola foto pekerjaan lapangan dan logo merek armada."
        action={<Button type="button" onClick={() => setEditor({ kind: tab, item: null })}><Plus aria-hidden="true" size={18} /> Tambah konten</Button>}
      />
      <div className="mb-5 flex flex-wrap gap-2" role="tablist" aria-label="Jenis konten">
        <Button type="button" role="tab" aria-selected={tab === "documentation"} variant={tab === "documentation" ? "primary" : "secondary"} onClick={() => { setTab("documentation"); setPage(1); }}>Dokumentasi lapangan</Button>
        <Button type="button" role="tab" aria-selected={tab === "brand"} variant={tab === "brand" ? "primary" : "secondary"} onClick={() => { setTab("brand"); setPage(1); }}>Logo merek</Button>
      </div>
      {activeQuery.error ? (
        <ErrorState message={activeQuery.error} onRetry={activeQuery.refetch} />
      ) : activeQuery.isLoading ? (
        <SkeletonGrid />
      ) : tab === "documentation" && documentationQuery.data?.items.length ? (
        <>
          <DataTable columns={documentColumns} rows={documentationQuery.data.items} getRowKey={(item) => item.id} />
          <div className="mt-5"><Pagination page={documentationQuery.data.meta.page} totalPages={documentationQuery.data.meta.total_pages} onPageChange={setPage} /></div>
        </>
      ) : tab === "brand" && brandQuery.data?.items.length ? (
        <>
          <DataTable columns={brandColumns} rows={brandQuery.data.items} getRowKey={(item) => item.id} />
          <div className="mt-5"><Pagination page={brandQuery.data.meta.page} totalPages={brandQuery.data.meta.total_pages} onPageChange={setPage} /></div>
        </>
      ) : (
        <EmptyState
          message={tab === "documentation" ? "Belum ada dokumentasi lapangan." : "Belum ada logo merek."}
          actionLabel="Tambah konten"
          onAction={() => setEditor({ kind: tab, item: null })}
        />
      )}
      <Modal
        open={editor !== null}
        title={editor?.kind === "brand" ? (editor.item ? "Edit logo merek" : "Tambah logo merek") : editor?.item ? "Edit dokumentasi" : "Tambah dokumentasi"}
        onClose={() => setEditor(null)}
        size="lg"
      >
        {editor?.kind === "documentation" && <DocumentationForm key={editor.item?.id ?? "new-doc"} initial={editor.item ?? undefined} isSaving={isSaving} onCancel={() => setEditor(null)} onSave={saveDocumentation} />}
        {editor?.kind === "brand" && <BrandLogoForm key={editor.item?.id ?? "new-brand"} initial={editor.item ?? undefined} isSaving={isSaving} onCancel={() => setEditor(null)} onSave={saveBrand} />}
      </Modal>
      <ConfirmDialog
        open={pendingDelete !== null}
        title="Hapus konten?"
        message={`${pendingDelete?.label ?? "Konten"} akan dihapus dari daftar aktif.`}
        isLoading={isDeleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => void deleteItem()}
      />
    </>
  );
}
