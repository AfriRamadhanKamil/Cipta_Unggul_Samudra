"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { AreaForm } from "@/components/admin/AreaForm";
import { PageHeading } from "@/components/admin/PageHeading";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { InputField } from "@/components/ui/InputField";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { SelectField } from "@/components/ui/SelectField";
import { SkeletonGrid } from "@/components/ui/Skeleton";
import { useAsyncQuery } from "@/hooks/useAsyncQuery";
import { useDebounce } from "@/hooks/useDebounce";
import { getApiErrorMessage } from "@/lib/api_client";
import { useToast } from "@/components/ui/ToastProvider";
import { areaService } from "@/services/api.service";
import type { AreaItem, CreateAreaPayload } from "@/types/catalog.types";

const pageSize = 10;

export default function AreasPage() {
  const toast = useToast();
  const [search, setSearch] = useState("");
  const [coverage, setCoverage] = useState<"ALL" | "true" | "false">("ALL");
  const [page, setPage] = useState(1);
  const [editor, setEditor] = useState<AreaItem | "new" | null>(null);
  const [pendingDelete, setPendingDelete] = useState<AreaItem | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const debouncedSearch = useDebounce(search);
  const queryKey = `areas:${page}:${coverage}:${debouncedSearch}`;
  const query = useAsyncQuery(queryKey, () =>
    areaService.listAdmin({
      page,
      limit: pageSize,
      search: debouncedSearch.trim() || undefined,
      is_main_coverage: coverage === "ALL" ? undefined : coverage,
      sort_by: "sort_order",
      order: "asc",
    }),
  );

  async function saveArea(payload: CreateAreaPayload) {
    setIsSaving(true);
    try {
      if (editor === "new") {
        await areaService.create(payload);
        toast.success("Wilayah berhasil ditambahkan.");
      } else if (editor) {
        await areaService.update(editor.id, payload);
        toast.success("Wilayah berhasil diperbarui.");
      }
      setEditor(null);
      query.refetch();
    } catch (reason: unknown) {
      toast.error(getApiErrorMessage(reason));
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteArea() {
    if (!pendingDelete) return;
    setIsDeleting(true);
    try {
      await areaService.remove(pendingDelete.id);
      toast.success("Wilayah berhasil dihapus.");
      setPendingDelete(null);
      query.refetch();
    } catch (reason: unknown) {
      toast.error(getApiErrorMessage(reason));
    } finally {
      setIsDeleting(false);
    }
  }

  const columns: Array<DataTableColumn<AreaItem>> = [
    {
      key: "name",
      header: "Nama wilayah",
      render: (area) => (
        <div>
          <p className="font-semibold text-brand-primary">{area.name}</p>
          <p className="text-xs text-text-muted">{area.slug}</p>
        </div>
      ),
    },
    {
      key: "coverage",
      header: "Cakupan",
      render: (area) => <Badge variant={area.is_main_coverage ? "success" : "neutral"}>{area.is_main_coverage ? "Bandung Raya" : "Cabang"}</Badge>,
    },
    {
      key: "branch",
      header: "Tautan",
      render: (area) => area.external_url ? <a className="break-all text-brand-primary underline" href={area.external_url} target="_blank" rel="noreferrer">Buka tautan</a> : <span className="text-text-muted">—</span>,
    },
    {
      key: "actions",
      header: "Aksi",
      render: (area) => (
        <div className="flex gap-1">
          <Button type="button" variant="ghost" aria-label={`Edit ${area.name}`} onClick={() => setEditor(area)}><Pencil aria-hidden="true" size={17} /></Button>
          <Button type="button" variant="ghost" aria-label={`Hapus ${area.name}`} onClick={() => setPendingDelete(area)}><Trash2 aria-hidden="true" size={17} /></Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeading
        title="Wilayah & cabang"
        description="Kelola cakupan Bandung Raya serta tautan wilayah cabang."
        action={<Button type="button" onClick={() => setEditor("new")}><Plus aria-hidden="true" size={18} /> Tambah wilayah</Button>}
      />
      <div className="mb-5 grid gap-4 rounded-xl border border-border bg-surface p-4 md:grid-cols-[1fr_15rem]">
        <InputField label="Cari wilayah" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Nama wilayah" />
        <SelectField label="Cakupan" value={coverage} onChange={(event) => { setCoverage(event.target.value as "ALL" | "true" | "false"); setPage(1); }}>
          <option value="ALL">Semua wilayah</option>
          <option value="true">Bandung Raya</option>
          <option value="false">Cabang kota lain</option>
        </SelectField>
      </div>
      {query.error ? (
        <ErrorState message={query.error} onRetry={query.refetch} />
      ) : query.isLoading ? (
        <SkeletonGrid />
      ) : !query.data?.items.length ? (
        <EmptyState message="Belum ada wilayah yang terdaftar." actionLabel="Tambah wilayah" onAction={() => setEditor("new")} />
      ) : (
        <>
          <DataTable columns={columns} rows={query.data.items} getRowKey={(area) => area.id} />
          <div className="mt-5"><Pagination page={query.data.meta.page} totalPages={query.data.meta.total_pages} onPageChange={setPage} /></div>
        </>
      )}
      <Modal open={editor !== null} title={editor === "new" ? "Tambah wilayah" : "Edit wilayah"} onClose={() => setEditor(null)}>
        {editor !== null && (
          <AreaForm
            key={editor === "new" ? "new-area" : editor.id}
            initial={editor === "new" ? undefined : editor}
            isSaving={isSaving}
            onCancel={() => setEditor(null)}
            onSave={saveArea}
          />
        )}
      </Modal>
      <ConfirmDialog
        open={pendingDelete !== null}
        title="Hapus wilayah?"
        message={`Wilayah ${pendingDelete?.name ?? ""} akan dihapus dari daftar aktif.`}
        isLoading={isDeleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => void deleteArea()}
      />
    </>
  );
}
