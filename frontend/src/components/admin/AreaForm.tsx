"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { InputField } from "@/components/ui/InputField";
import { TextareaField } from "@/components/ui/TextareaField";
import type { AreaItem, CreateAreaPayload } from "@/types/catalog.types";

export function AreaForm({
  initial,
  isSaving,
  onCancel,
  onSave,
}: {
  initial?: AreaItem;
  isSaving: boolean;
  onCancel: () => void;
  onSave: (payload: CreateAreaPayload) => Promise<void>;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [mainCoverage, setMainCoverage] = useState(initial?.is_main_coverage ?? true);
  const [externalUrl, setExternalUrl] = useState(initial?.external_url ?? "");
  const [sortOrder, setSortOrder] = useState(String(initial?.sort_order ?? 0));
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = "Nama wilayah minimal 2 karakter.";
    if (!mainCoverage) {
      try {
        new URL(externalUrl);
      } catch {
        next.externalUrl = "Masukkan URL cabang yang valid.";
      }
    }
    if (!Number.isInteger(Number(sortOrder)) || Number(sortOrder) < 0) {
      next.sortOrder = "Urutan harus berupa bilangan bulat positif.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validate()) return;
    await onSave({
      name: name.trim(),
      slug: slug.trim() || undefined,
      description: description.trim() || null,
      is_main_coverage: mainCoverage,
      external_url: mainCoverage ? null : externalUrl.trim(),
      sort_order: Number(sortOrder),
    });
  }

  return (
    <form className="grid gap-4" onSubmit={(event) => void handleSubmit(event)} noValidate>
      <InputField label="Nama wilayah" required value={name} onChange={(event) => setName(event.target.value)} onBlur={validate} error={errors.name} />
      <InputField label="Slug (opsional)" value={slug} onChange={(event) => setSlug(event.target.value)} />
      <TextareaField label="Deskripsi" value={description} onChange={(event) => setDescription(event.target.value)} />
      <label className="inline-flex min-h-[44px] items-center gap-3 font-medium">
        <input type="checkbox" checked={mainCoverage} onChange={(event) => setMainCoverage(event.target.checked)} className="size-5 accent-brand-primary" />
        Bagian dari cakupan utama Bandung Raya
      </label>
      {!mainCoverage && (
        <InputField
          label="URL halaman cabang"
          type="url"
          required
          value={externalUrl}
          onChange={(event) => setExternalUrl(event.target.value)}
          onBlur={validate}
          error={errors.externalUrl}
        />
      )}
      <InputField label="Urutan tampil" type="number" min={0} step={1} value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} onBlur={validate} error={errors.sortOrder} />
      <div className="flex flex-col-reverse justify-end gap-3 pt-2 sm:flex-row">
        <Button type="button" variant="secondary" onClick={onCancel}>Batal</Button>
        <Button type="submit" isLoading={isSaving}>{initial ? "Simpan perubahan" : "Tambah wilayah"}</Button>
      </div>
    </form>
  );
}
