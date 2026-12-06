"use client";

import { useId, type InputHTMLAttributes } from "react";

interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export function InputField({ label, error, id, className = "", ...props }: InputFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className="grid gap-1.5">
      <label htmlFor={inputId} className="text-sm font-medium text-text-primary">
        {label}
      </label>
      <input
        {...props}
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`min-h-[44px] w-full rounded-lg border border-border bg-surface px-3 py-2 text-text-primary placeholder:text-text-muted ${className}`}
      />
      {error && (
        <p id={errorId} className="text-sm text-status-danger">
          {error}
        </p>
      )}
    </div>
  );
}
