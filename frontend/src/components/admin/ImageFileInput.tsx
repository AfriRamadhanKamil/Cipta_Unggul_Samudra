"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { InputField } from "@/components/ui/InputField";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const maxBytes = 5 * 1024 * 1024;

export function ImageFileInput({
  label = "Foto",
  initialUrl,
  onChange,
}: {
  label?: string;
  initialUrl?: string | null;
  onChange: (file: File | null) => void;
}) {
  const [error, setError] = useState<string | undefined>();
  const [previewUrl, setPreviewUrl] = useState<string | null>(initialUrl ?? null);
  const objectUrlRef = useRef<string | null>(null);

  useEffect(
    () => () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    },
    [],
  );

  function handleFileChange(selected: File | null) {
    if (selected && !allowedTypes.has(selected.type)) {
      setError("Pilih gambar JPEG, PNG, atau WebP.");
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
      setPreviewUrl(initialUrl ?? null);
      onChange(null);
      return;
    }
    if (selected && selected.size > maxBytes) {
      setError("Ukuran gambar maksimal 5 MB.");
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
      setPreviewUrl(initialUrl ?? null);
      onChange(null);
      return;
    }
    setError(undefined);
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = selected ? URL.createObjectURL(selected) : null;
    setPreviewUrl(objectUrlRef.current ?? initialUrl ?? null);
    onChange(selected);
  }

  return (
    <div className="grid gap-3">
      <InputField
        label={label}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        error={error}
        onChange={(event) => handleFileChange(event.target.files?.[0] ?? null)}
      />
      {previewUrl && (
        <Image
          src={previewUrl}
          alt="Pratinjau gambar yang dipilih"
          width={192}
          height={144}
          unoptimized
          className="h-36 w-48 rounded-lg border border-border object-cover"
        />
      )}
      <p className="text-xs text-text-muted">JPEG, PNG, atau WebP. Maksimal 5 MB.</p>
    </div>
  );
}
