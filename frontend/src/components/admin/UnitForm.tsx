"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { InputField } from "@/components/ui/InputField";
import { SelectField } from "@/components/ui/SelectField";
import { TextareaField } from "@/components/ui/TextareaField";
import { ImageFileInput } from "@/components/admin/ImageFileInput";
import type {
  CreateUnitPayload,
  UnitCategoryItem,
  UnitItem,
} from "@/types/catalog.types";

interface UnitFormProps {
  initial?: UnitItem;
  categories: UnitCategoryItem[];
  isSaving: boolean;
  onCancel: () => void;
  onAddCategory: (name: string) => Promise<UnitCategoryItem>;
  onSave: (payload: CreateUnitPayload, file: File | null) => Promise<void>;
}

export function UnitForm({
  initial,
  categories,
  isSaving,
  onCancel,
  onAddCategory,
  onSave,
}: UnitFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [categoryId, setCategoryId] = useState(
    initial?.category_id ?? categories[0]?.id ?? "",
  );
  const [capacity, setCapacity] = useState(initial?.capacity ?? "");
  const [capacityTons, setCapacityTons] = useState(
    initial?.capacity_tons === null || initial?.capacity_tons === undefined
      ? ""
      : String(initial.capacity_tons),
  );
  const [maxLiftHeight, setMaxLiftHeight] = useState(
    initial?.max_lift_height_m === null || initial?.max_lift_height_m === undefined
      ? ""
      : String(initial.max_lift_height_m),
  );
  const [quantity, setQuantity] = useState(String(initial?.quantity ?? 1));
  const [prices, setPrices] = useState({
    daily: initial?.prices.daily === null || initial?.prices.daily === undefined ? "" : String(initial.prices.daily),
    weekly: initial?.prices.weekly === null || initial?.prices.weekly === undefined ? "" : String(initial.prices.weekly),
    monthly: initial?.prices.monthly === null || initial?.prices.monthly === undefined ? "" : String(initial.prices.monthly),
    per_job: initial?.prices.per_job === null || initial?.prices.per_job === undefined ? "" : String(initial.prices.per_job),
  });
  const [newCategoryName, setNewCategoryName] = useState("");
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [description, setDescription] = useState(initial?.description ?? "");
  const [sortOrder, setSortOrder] = useState(String(initial?.sort_order ?? 0));
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = "Nama unit minimal 2 karakter.";
    if (!categoryId) next.category = "Pilih atau tambahkan kategori.";
    if (!capacity.trim()) next.capacity = "Kapasitas wajib diisi.";
    if (capacityTons && (!Number.isFinite(Number(capacityTons)) || Number(capacityTons) <= 0)) {
      next.capacityTons = "Kapasitas tonase harus lebih dari nol.";
    }
    if (maxLiftHeight && (!Number.isFinite(Number(maxLiftHeight)) || Number(maxLiftHeight) <= 0)) {
      next.maxLiftHeight = "Ketinggian angkat harus lebih dari nol.";
    }
    if (!Number.isInteger(Number(quantity)) || Number(quantity) < 1) {
      next.quantity = "Jumlah unit minimal 1.";
    }
    for (const [period, value] of Object.entries(prices)) {
      if (value && (!Number.isFinite(Number(value)) || Number(value) < 0)) {
        next[`price_${period}`] = "Harga harus nol atau lebih.";
      }
    }
    if (!Number.isInteger(Number(sortOrder)) || Number(sortOrder) < 0) {
      next.sortOrder = "Urutan harus berupa bilangan bulat positif.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function addCategory() {
    if (newCategoryName.trim().length < 2) {
      setErrors((current) => ({ ...current, category: "Nama kategori minimal 2 karakter." }));
      return;
    }
    setIsAddingCategory(true);
    try {
      const created = await onAddCategory(newCategoryName.trim());
      setCategoryId(created.id);
      setNewCategoryName("");
      setErrors((current) => ({ ...current, category: "" }));
    } catch {
      setErrors((current) => ({ ...current, category: "Kategori belum berhasil ditambahkan." }));
    } finally {
      setIsAddingCategory(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validate()) return;
    await onSave(
      {
        name: name.trim(),
        slug: slug.trim() || undefined,
        category_id: categoryId,
        capacity: capacity.trim(),
        capacity_tons: capacityTons ? Number(capacityTons) : null,
        max_lift_height_m: maxLiftHeight ? Number(maxLiftHeight) : null,
        quantity: Number(quantity),
        prices: {
          daily: prices.daily ? Number(prices.daily) : null,
          weekly: prices.weekly ? Number(prices.weekly) : null,
          monthly: prices.monthly ? Number(prices.monthly) : null,
          per_job: prices.per_job ? Number(prices.per_job) : null,
        },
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
      <div className="grid gap-2">
        <SelectField
          label="Kategori"
          required
          value={categoryId}
          error={errors.category}
          onChange={(event) => setCategoryId(event.target.value)}
        >
          <option value="">Pilih kategori</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
        </SelectField>
        <div className="flex gap-2">
          <InputField
            label="Tambah kategori"
            value={newCategoryName}
            onChange={(event) => setNewCategoryName(event.target.value)}
            placeholder="Contoh: Telehandler"
          />
          <Button type="button" className="mt-6 shrink-0" variant="secondary" isLoading={isAddingCategory} onClick={() => void addCategory()}>
            Tambah
          </Button>
        </div>
      </div>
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
      <div className="grid gap-4 sm:grid-cols-3">
        <InputField
          label="Tonase maksimum (ton)"
          type="number"
          min="0.01"
          step="0.01"
          value={capacityTons}
          onChange={(event) => setCapacityTons(event.target.value)}
          error={errors.capacityTons}
        />
        <InputField
          label="Ketinggian angkat (meter)"
          type="number"
          min="0.01"
          step="0.01"
          value={maxLiftHeight}
          onChange={(event) => setMaxLiftHeight(event.target.value)}
          error={errors.maxLiftHeight}
        />
        <InputField
          label="Jumlah unit"
          type="number"
          min={1}
          step={1}
          required
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          error={errors.quantity}
        />
      </div>
      <fieldset className="grid gap-3 rounded-lg border border-border p-4">
        <legend className="px-1 text-sm font-semibold">Harga sewa per unit (Rp)</legend>
        {([
          ["daily", "Harian"],
          ["weekly", "Mingguan"],
          ["monthly", "Bulanan"],
          ["per_job", "Satu pekerjaan (opsional)"],
        ] as const).map(([period, label]) => (
          <InputField
            key={period}
            label={label}
            type="number"
            min={0}
            step={1000}
            value={prices[period]}
            onChange={(event) => setPrices((current) => ({ ...current, [period]: event.target.value }))}
            error={errors[`price_${period}`]}
          />
        ))}
        <p className="text-xs text-text-muted">Harga harian adalah harga yang ditampilkan pada katalog publik.</p>
      </fieldset>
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
