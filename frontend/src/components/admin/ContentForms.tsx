"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { InputField } from "@/components/ui/InputField";
import { TextareaField } from "@/components/ui/TextareaField";
import { ImageFileInput } from "@/components/admin/ImageFileInput";
import type {
  BotQuestionItem,
  BrandLogoItem,
  CreateBotQuestionPayload,
  CreateBrandLogoPayload,
  CreateDocumentationPayload,
  CreateFaqPayload,
  DocumentationItem,
  FaqItem,
} from "@/types/content.types";

export function DocumentationForm({
  initial,
  isSaving,
  onCancel,
  onSave,
}: {
  initial?: DocumentationItem;
  isSaving: boolean;
  onCancel: () => void;
  onSave: (payload: CreateDocumentationPayload, file: File | null) => Promise<void>;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [caption, setCaption] = useState(initial?.caption ?? "");
  const [sortOrder, setSortOrder] = useState(String(initial?.sort_order ?? 0));
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (title.trim().length < 2) {
      setError("Judul minimal 2 karakter.");
      return;
    }
    if (!initial?.image_url && !file) {
      setError("Pilih gambar dokumentasi.");
      return;
    }
    setError("");
    await onSave(
      {
        title: title.trim(),
        caption: caption.trim() || null,
        image_url: initial?.image_url ?? "",
        sort_order: Math.max(0, Number(sortOrder) || 0),
        is_published: initial?.is_published ?? true,
      },
      file,
    );
  }

  return (
    <form className="grid gap-4" onSubmit={(event) => void submit(event)} noValidate>
      <InputField label="Judul" required value={title} onChange={(event) => setTitle(event.target.value)} />
      <TextareaField label="Caption" value={caption} onChange={(event) => setCaption(event.target.value)} />
      <InputField label="Urutan tampil" type="number" min={0} step={1} value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} />
      <ImageFileInput label="Gambar dokumentasi" initialUrl={initial?.image_url} onChange={setFile} />
      {error && <p role="alert" className="text-sm text-status-danger">{error}</p>}
      <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
        <Button type="button" variant="secondary" onClick={onCancel}>Batal</Button>
        <Button type="submit" isLoading={isSaving}>{initial ? "Simpan perubahan" : "Tambah dokumentasi"}</Button>
      </div>
    </form>
  );
}

export function BrandLogoForm({
  initial,
  isSaving,
  onCancel,
  onSave,
}: {
  initial?: BrandLogoItem;
  isSaving: boolean;
  onCancel: () => void;
  onSave: (payload: CreateBrandLogoPayload, file: File | null) => Promise<void>;
}) {
  const [brandName, setBrandName] = useState(initial?.brand_name ?? "");
  const [sortOrder, setSortOrder] = useState(String(initial?.sort_order ?? 0));
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!brandName.trim()) {
      setError("Nama merek wajib diisi.");
      return;
    }
    if (!initial?.logo_url && !file) {
      setError("Pilih gambar logo.");
      return;
    }
    setError("");
    await onSave(
      {
        brand_name: brandName.trim(),
        logo_url: initial?.logo_url ?? "",
        sort_order: Math.max(0, Number(sortOrder) || 0),
        is_published: initial?.is_published ?? true,
      },
      file,
    );
  }

  return (
    <form className="grid gap-4" onSubmit={(event) => void submit(event)} noValidate>
      <InputField label="Nama merek" required value={brandName} onChange={(event) => setBrandName(event.target.value)} />
      <InputField label="Urutan tampil" type="number" min={0} step={1} value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} />
      <ImageFileInput label="Logo merek" initialUrl={initial?.logo_url} onChange={setFile} />
      {error && <p role="alert" className="text-sm text-status-danger">{error}</p>}
      <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
        <Button type="button" variant="secondary" onClick={onCancel}>Batal</Button>
        <Button type="submit" isLoading={isSaving}>{initial ? "Simpan perubahan" : "Tambah logo"}</Button>
      </div>
    </form>
  );
}

export function FaqForm({
  initial,
  isSaving,
  onCancel,
  onSave,
}: {
  initial?: FaqItem;
  isSaving: boolean;
  onCancel: () => void;
  onSave: (payload: CreateFaqPayload) => Promise<void>;
}) {
  const [question, setQuestion] = useState(initial?.question ?? "");
  const [answer, setAnswer] = useState(initial?.answer ?? "");
  const [sortOrder, setSortOrder] = useState(String(initial?.sort_order ?? 0));
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (question.trim().length < 3 || answer.trim().length < 3) {
      setError("Pertanyaan dan jawaban minimal 3 karakter.");
      return;
    }
    setError("");
    await onSave({
      question: question.trim(),
      answer: answer.trim(),
      sort_order: Math.max(0, Number(sortOrder) || 0),
      is_published: initial?.is_published ?? true,
    });
  }

  return (
    <form className="grid gap-4" onSubmit={(event) => void submit(event)} noValidate>
      <InputField label="Pertanyaan" required value={question} onChange={(event) => setQuestion(event.target.value)} />
      <TextareaField label="Jawaban" required value={answer} onChange={(event) => setAnswer(event.target.value)} />
      <InputField label="Urutan tampil" type="number" min={0} step={1} value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} />
      {error && <p role="alert" className="text-sm text-status-danger">{error}</p>}
      <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
        <Button type="button" variant="secondary" onClick={onCancel}>Batal</Button>
        <Button type="submit" isLoading={isSaving}>{initial ? "Simpan perubahan" : "Tambah FAQ"}</Button>
      </div>
    </form>
  );
}

export function BotQuestionForm({
  initial,
  isSaving,
  onCancel,
  onSave,
}: {
  initial?: BotQuestionItem;
  isSaving: boolean;
  onCancel: () => void;
  onSave: (payload: CreateBotQuestionPayload) => Promise<void>;
}) {
  const [stepOrder, setStepOrder] = useState(String(initial?.step_order ?? 1));
  const [fieldKey, setFieldKey] = useState(initial?.field_key ?? "");
  const [fieldLabel, setFieldLabel] = useState(initial?.field_label ?? "");
  const [questionText, setQuestionText] = useState(initial?.question_text ?? "");
  const [isRequired, setIsRequired] = useState(initial?.is_required ?? true);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (Number(stepOrder) < 1 || !Number.isInteger(Number(stepOrder))) {
      setError("Urutan harus berupa bilangan bulat mulai dari 1.");
      return;
    }
    if (!/^[a-z0-9_]{2,60}$/.test(fieldKey)) {
      setError("Field key harus snake_case huruf kecil.");
      return;
    }
    if (fieldLabel.trim().length < 2 || questionText.trim().length < 3) {
      setError("Label minimal 2 karakter dan pertanyaan minimal 3 karakter.");
      return;
    }
    setError("");
    await onSave({
      step_order: Number(stepOrder),
      field_key: fieldKey.trim(),
      field_label: fieldLabel.trim(),
      question_text: questionText.trim(),
      is_required: isRequired,
      is_active: initial?.is_active ?? true,
    });
  }

  return (
    <form className="grid gap-4" onSubmit={(event) => void submit(event)} noValidate>
      <InputField label="Urutan pertanyaan" type="number" min={1} step={1} value={stepOrder} onChange={(event) => setStepOrder(event.target.value)} />
      <InputField label="Field key" required value={fieldKey} onChange={(event) => setFieldKey(event.target.value)} placeholder="project_location" />
      <InputField label="Label field" required value={fieldLabel} onChange={(event) => setFieldLabel(event.target.value)} />
      <TextareaField label="Teks pertanyaan" required value={questionText} onChange={(event) => setQuestionText(event.target.value)} />
      <label className="inline-flex min-h-[44px] items-center gap-3 font-medium">
        <input type="checkbox" checked={isRequired} onChange={(event) => setIsRequired(event.target.checked)} className="size-5 accent-brand-primary" />
        Jawaban wajib diisi
      </label>
      {error && <p role="alert" className="text-sm text-status-danger">{error}</p>}
      <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
        <Button type="button" variant="secondary" onClick={onCancel}>Batal</Button>
        <Button type="submit" isLoading={isSaving}>{initial ? "Simpan perubahan" : "Tambah pertanyaan"}</Button>
      </div>
    </form>
  );
}
