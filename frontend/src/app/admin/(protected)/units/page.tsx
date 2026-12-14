"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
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
import {
  unitCategoryService,
  unitService,
  uploadImage,
} from "@/services/api.service";
import type { CreateUnitPayload, UnitCategory, UnitItem } from "@/types/catalog.types";
import { useToast } from "@/components/ui/ToastProvider";
import { PageHeading } from "@/components/admin/PageHeading";
import { UnitForm } from "@/components/admin/UnitForm";

const pageSize = 10;

export default function UnitsPage() {
  const toast = useToast();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"ALL" | UnitCategory>("ALL");
  const [page, setPage] = useState(1);
  const [editor, setEditor] = useState<UnitItem | "new" | null>(null);
  const [pendingDelete, setPendingDelete] = useState<UnitItem | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [busyToggleId, setBusyToggleId] = useState<string | null>(null);
  const debouncedSearch = useDebounce(search);
  const queryKey = `units:${page}:${category}:${debouncedSearch}`;
  const query = useAsyncQuery(
    queryKey,
    () =>
      unitService.listAdmin({
        page,
        limit: pageSize,
        search: debouncedSearch.trim() || undefined,
        category: category === "ALL" ? undefined : category,
        sort_by: "sort_order",
        order: "asc",
      }),
  );
  const categoriesQuery = useAsyncQuery(
    "unit-categories-admin",
    unitCategoryService.listAdmin,
  );

  async function saveUnit(payload: CreateUnitPayload, file: File | null) {
    setIsSaving(true);
    try {
      const image = file ? await uploadImage(file, "units") : null;
      const data = image ? { ...payload, image_url: image.url } : payload;
      if (editor === "new") {
        await unitService.create(data);
        toast.success("Unit berhasil ditambahkan.");
      } else if (editor) {
        await unitService.update(editor.id, data);
        toast.success("Unit berhasil diperbarui.");
      }
      setEditor(null);
      query.refetch();
    } catch (reason: unknown) {
      toast.error(getApiErrorMessage(reason));
    } finally {
      setIsSaving(false);
    }
  }

  async function addCategory(name: string) {
    try {
      const category = await unitCategoryService.create(name);
      categoriesQuery.refetch();
      toast.success("Kategori berhasil ditambahkan.");
      return category;
    } catch (reason: unknown) {
      toast.error(getApiErrorMessage(reason));
      throw reason;
    }
  }

  async function toggleAvailability(unit: UnitItem) {
    const nextValue = !unit.is_available;
    setBusyToggleId(unit.id);
    query.updateData((current) => ({
      ...current,
      items: current.items.map((row) =>
        row.id === unit.id ? { ...row, is_available: nextValue } : row,
      ),
    }));
    try {
      await unitService.updateAvailability(unit.id, nextValue);
      toast.success("Status ketersediaan diperbarui.");
      query.refetch();
    } catch (reason: unknown) {
      query.updateData((current) => ({
        ...current,
        items: current.items.map((row) =>
          row.id === unit.id ? { ...row, is_available: unit.is_available } : row,
        ),
      }));
      toast.error(getApiErrorMessage(reason));
    } finally {
      setBusyToggleId(null);
    }
  }

  async function deleteUnit() {
    if (!pendingDelete) return;
    setIsDeleting(true);
    try {
      await unitService.remove(pendingDelete.id);
      toast.success("Unit berhasil dihapus.");
      setPendingDelete(null);
      query.refetch();
    } catch (reason: unknown) {
      toast.error(getApiErrorMessage(reason));
    } finally {
      setIsDeleting(false);
    }
  }

  const columns: Array<DataTableColumn<UnitItem>> = [
    {
      key: "unit",
      header: "Unit",
      render: (unit) => (
        <div>
          <p className="font-semibold text-brand-primary">{unit.name}</p>
          <p className="text-xs text-text-muted">{unit.category} · {unit.capacity}</p>
        </div>
      ),
    },
    {
      key: "availability",
      header: "Ketersediaan",
      render: (unit) => (
        <button
          type="button"
          role="switch"
          aria-checked={unit.is_available}
          aria-label={`Ubah ketersediaan ${unit.name}`}
          disabled={busyToggleId === unit.id}
          onClick={() => void toggleAvailability(unit)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-2 text-sm disabled:opacity-60"
        >
          <Badge variant={unit.is_available ? "success" : "warning"}>
            {unit.is_available ? "Tersedia" : "Disewa"}
          </Badge>
        </button>
      ),
    },
    {
      key: "actions",
      header: "Aksi",
      render: (unit) => (
        <div className="flex gap-1">
          <Button type="button" variant="ghost" aria-label={`Edit ${unit.name}`} onClick={() => setEditor(unit)}>
            <Pencil aria-hidden="true" size={17} />
          </Button>
          <Button type="button" variant="ghost" aria-label={`Hapus ${unit.name}`} onClick={() => setPendingDelete(unit)}>
            <Trash2 aria-hidden="true" size={17} />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeading
        title="Katalog unit"
        description="Kelola armada Crane dan Forklift yang ditampilkan kepada pelanggan."
        action={<Button type="button" onClick={() => setEditor("new")}><Plus aria-hidden="true" size={18} /> Tambah unit</Button>}
      />
      <div className="mb-5 grid gap-4 rounded-xl border border-border bg-surface p-4 md:grid-cols-[1fr_15rem]">
        <InputField
          label="Cari unit"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder="Cari nama unit"
        />
        <SelectField label="Kategori" value={category} onChange={(event) => {
          setCategory(event.target.value as "ALL" | UnitCategory);
          setPage(1);
        }}>
          <option value="ALL">Semua kategori</option>
          {categoriesQuery.data?.map((item) => (
            <option key={item.id} value={item.code}>{item.name}</option>
          ))}
        </SelectField>
      </div>
      {query.error ? (
        <ErrorState message={query.error} onRetry={query.refetch} />
      ) : query.isLoading ? (
        <SkeletonGrid />
      ) : !query.data?.items.length ? (
        <EmptyState message="Belum ada unit. Tambahkan armada untuk menampilkannya." actionLabel="Tambah unit" onAction={() => setEditor("new")} />
      ) : (
        <>
          <DataTable columns={columns} rows={query.data.items} getRowKey={(unit) => unit.id} />
          <div className="mt-5">
            <Pagination
              page={query.data.meta.page}
              totalPages={query.data.meta.total_pages}
              onPageChange={setPage}
            />
          </div>
        </>
      )}
      <Modal open={editor !== null} title={editor === "new" ? "Tambah unit" : "Edit unit"} onClose={() => setEditor(null)} size="lg">
        {editor !== null && (
          <UnitForm
            key={editor === "new" ? "new-unit" : editor.id}
            initial={editor === "new" ? undefined : editor}
            categories={categoriesQuery.data ?? []}
            isSaving={isSaving}
            onCancel={() => setEditor(null)}
            onAddCategory={addCategory}
            onSave={saveUnit}
          />
        )}
      </Modal>
      <ConfirmDialog
        open={pendingDelete !== null}
        title="Hapus unit?"
        message={`Unit ${pendingDelete?.name ?? ""} akan dihapus dari katalog aktif.`}
        isLoading={isDeleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => void deleteUnit()}
      />
    </>
  );
}
