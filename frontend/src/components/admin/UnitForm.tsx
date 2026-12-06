"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { InputField } from "@/components/ui/InputField";
import { SelectField } from "@/components/ui/SelectField";
import { TextareaField } from "@/components/ui/TextareaField";
import { ImageFileInput } from "@/components/admin/ImageFileInput";
import type { CreateUnitPayload, UnitItem } from "@/types/catalog.types";

interface UnitFormProps {
  initial?: UnitItem;
  isSaving: boolean;
  onCancel: () => void;
  onSave: (payload: CreateUnitPayload, file: File | null) => Promise<void>;
}

export function UnitForm({ initial, isSaving, onCancel, onSave }: UnitFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [category, setCategory] = useState<"CRANE" | "FORKLIFT">(initial?.category ?? "CRANE");
  const [capacity, setCapacity] = useState(initial?.capacity ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [sortOrder, setSortOrder] = useState(String(initial?.sort_order ?? 0));
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = "Nama unit minimal 2 karakter.";
    if (!capacity.trim()) next.capacity = "Kapasitas wajib diisi.";
    if (!Number.isInteger(Number(sortOrder)) || Number(sortOrder) < 0) {
      next.sortOrder = "Urutan harus berupa bilangan bulat positif.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validate()) return;
    await onSave(
      {
        name: name.trim(),
        slug: slug.trim() || undefined,
        category,
        capacity: capacity.trim(),
        description: description.trim() || null,
        image_url: initial?.image_url ?? null,
        is_available: initial?.is_available ?? true,
        sort_order: Number(sortOrder),
      },
      file,
    );
  }

  return (
    <form className="grid gap-4" onSubmit={(event) => void handleSubmit(event)} noValidate>
      <InputField
        label="Nama unit"
        required
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          if (errors.name) setErrors((current) => ({ ...current, name: "" }));
        }}
        onBlur={validate}
        error={errors.name}
      />
      <InputField label="Slug (opsional)" value={slug} onChange={(event) => setSlug(event.target.value)} />
      <SelectField label="Kategori" value={category} onChange={(event) => setCategory(event.target.value as "CRANE" | "FORKLIFT")}>
        <option value="CRANE">Crane</option>
        <option value="FORKLIFT">Forklift</option>
      </SelectField>
      <InputField
        label="Kapasitas"
        required
        placeholder="Contoh: 25 ton"
        value={capacity}
        onChange={(event) => {
          setCapacity(event.target.value);
          if (errors.capacity) setErrors((current) => ({ ...current, capacity: "" }));
        }}
        onBlur={validate}
        error={errors.capacity}
      />
      <TextareaField label="Deskripsi teknis" value={description} onChange={(event) => setDescription(event.target.value)} />
      <InputField
        label="Urutan tampil"
        type="number"
        min={0}
        step={1}
        value={sortOrder}
        onChange={(event) => setSortOrder(event.target.value)}
        onBlur={validate}
        error={errors.sortOrder}
      />
      <ImageFileInput label="Foto unit" initialUrl={initial?.image_url} onChange={setFile} />
      <div className="flex flex-col-reverse justify-end gap-3 pt-2 sm:flex-row">
        <Button type="button" variant="secondary" onClick={onCancel}>Batal</Button>
        <Button type="submit" isLoading={isSaving}>{initial ? "Simpan perubahan" : "Tambah unit"}</Button>
      </div>
    </form>
  );
}
