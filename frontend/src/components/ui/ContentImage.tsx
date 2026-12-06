"use client";

import { useState } from "react";
import Image from "next/image";

interface ContentImageProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  className: string;
  fallbackLabel?: string;
}

export function ContentImage({
  src,
  alt,
  width,
  height,
  className,
  fallbackLabel = "Gambar belum tersedia",
}: ContentImageProps) {
  const [failed, setFailed] = useState(false);
  const isBackendUpload = src.startsWith("/uploads/");
  const isRemoteImage = /^https?:\/\//.test(src);

  if (failed || (!isBackendUpload && !isRemoteImage)) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackLabel}
        className={`grid place-items-center bg-surface-muted p-3 text-center text-sm text-text-muted ${className}`}
      >
        {fallbackLabel}
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      unoptimized
      loading="lazy"
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
