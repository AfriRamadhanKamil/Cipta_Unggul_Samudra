"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { FaqForm } from "@/components/admin/ContentForms";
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
import { useToast } from "@/components/ui/ToastProvider";
import { faqService } from "@/services/api.service";
import type { CreateFaqPayload, FaqItem } from "@/types/content.types";

const pageSize = 10;

export default function FaqsPage() {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [editor, setEditor] = useState<FaqItem | "new" | null>(null);
  const [pendingDelete, setPendingDelete] = useState<FaqItem | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const query = useAsyncQuery(`admin-faqs:${page}`, () =>
    faqService.list({ page, limit: pageSize, sort_by: "sort_order", order: "asc" }),
  );

  async function saveFaq(payload: CreateFaqPayload) {
    setIsSaving(true);
    try {
      if (editor === "new") {
        await faqService.create(payload);
        toast.success("FAQ berhasil ditambahkan.");
      } else if (editor) {
        await faqService.update(editor.id, payload);
        toast.success("FAQ berhasil diperbarui.");
      }
      setEditor(null);
      query.refetch();
    } catch (reason: unknown) {
      toast.error(getApiErrorMessage(reason));
    } finally {
      setIsSaving(false);
    }
  }

  async function togglePublished(faq: FaqItem) {
    try {
      await faqService.update(faq.id, { is_published: !faq.is_published });
      toast.success("Status publikasi FAQ diperbarui.");
      query.refetch();
    } catch (reason: unknown) {
      toast.error(getApiErrorMessage(reason));
    }
  }

  async function deleteFaq() {
    if (!pendingDelete) return;
    setIsDeleting(true);
    try {
      await faqService.remove(pendingDelete.id);
      toast.success("FAQ berhasil dihapus.");
      setPendingDelete(null);
      query.refetch();
    } catch (reason: unknown) {
      toast.error(getApiErrorMessage(reason));
    } finally {
      setIsDeleting(false);
    }
  }

  const columns: Array<DataTableColumn<FaqItem>> = [
    { key: "question", header: "Pertanyaan", render: (faq) => <div><p className="font-semibold text-brand-primary">{faq.question}</p><p className="mt-1 line-clamp-2 text-sm text-text-muted">{faq.answer}</p></div> },
    { key: "published", header: "Publikasi", render: (faq) => <Button type="button" variant="ghost" onClick={() => void togglePublished(faq)}><Badge variant={faq.is_published ? "success" : "neutral"}>{faq.is_published ? "Terbit" : "Draft"}</Badge></Button> },
    { key: "actions", header: "Aksi", render: (faq) => <div className="flex gap-1"><Button type="button" variant="ghost" aria-label="Edit FAQ" onClick={() => setEditor(faq)}><Pencil aria-hidden="true" size={17} /></Button><Button type="button" variant="ghost" aria-label="Hapus FAQ" onClick={() => setPendingDelete(faq)}><Trash2 aria-hidden="true" size={17} /></Button></div> },
  ];

  return (
    <>
      <PageHeading
        title="FAQ"
        description="Kelola pertanyaan dan jawaban yang ditampilkan pada website publik."
        action={<Button type="button" onClick={() => setEditor("new")}><Plus aria-hidden="true" size={18} /> Tambah FAQ</Button>}
      />
      {query.error ? (
        <ErrorState message={query.error} onRetry={query.refetch} />
      ) : query.isLoading ? (
        <SkeletonGrid />
      ) : !query.data?.items.length ? (
        <EmptyState message="Belum ada FAQ." actionLabel="Tambah FAQ" onAction={() => setEditor("new")} />
      ) : (
        <>
          <DataTable columns={columns} rows={query.data.items} getRowKey={(faq) => faq.id} />
          <div className="mt-5"><Pagination page={query.data.meta.page} totalPages={query.data.meta.total_pages} onPageChange={setPage} /></div>
        </>
      )}
      <Modal open={editor !== null} title={editor === "new" ? "Tambah FAQ" : "Edit FAQ"} onClose={() => setEditor(null)} size="lg">
        {editor !== null && <FaqForm key={editor === "new" ? "new-faq" : editor.id} initial={editor === "new" ? undefined : editor} isSaving={isSaving} onCancel={() => setEditor(null)} onSave={saveFaq} />}
      </Modal>
      <ConfirmDialog
        open={pendingDelete !== null}
        title="Hapus FAQ?"
        message="FAQ ini akan dihapus dari daftar aktif."
        isLoading={isDeleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => void deleteFaq()}
      />
    </>
  );
}
