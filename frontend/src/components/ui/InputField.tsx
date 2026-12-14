"use client";

import { forwardRef, useId, type InputHTMLAttributes } from "react";

interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const InputField = forwardRef<HTMLInputElement, InputFieldProps>(
  function InputField({ label, error, id, className = "", required, ...props }, ref) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;

    return (
      <div className="grid gap-1.5">
        <label htmlFor={inputId} className="text-sm font-medium text-text-primary">
          {label}{required ? <span className="ml-1 text-status-danger" aria-hidden="true">*</span> : null}
        </label>
        <input
          {...props}
          ref={ref}
          id={inputId}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`min-h-11 w-full rounded-lg border border-border-strong bg-surface px-3.5 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-2 focus:border-brand-accent focus:ring-4 focus:ring-brand-accent/20 ${className}`}
        />
        {error && (
          <p id={errorId} className="text-sm text-status-danger">
            {error}
          </p>
        )}
      </div>
    );
  },
);
