"use client";

import { useId, type ReactNode, type SelectHTMLAttributes } from "react";

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  children: ReactNode;
}

export function SelectField({
  label,
  error,
  id,
  className = "",
  required,
  children,
  ...props
}: SelectFieldProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const errorId = `${selectId}-error`;

  return (
    <div className="grid gap-1.5">
      <label htmlFor={selectId} className="text-sm font-medium text-text-primary">
        {label}{required ? <span className="ml-1 text-status-danger" aria-hidden="true">*</span> : null}
      </label>
      <select
        {...props}
        id={selectId}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`min-h-11 w-full rounded-lg border border-border-strong bg-surface px-3.5 py-2 text-sm text-text-primary focus:border-2 focus:border-brand-accent focus:ring-4 focus:ring-brand-accent/20 ${className}`}
      >
        {children}
      </select>
      {error && (
        <p id={errorId} className="text-sm text-status-danger">
          {error}
        </p>
      )}
    </div>
  );
}
