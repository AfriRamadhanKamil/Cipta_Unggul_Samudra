import type { HTMLAttributes, ReactNode } from "react";

export function Card({
  children,
  className = "",
  ...props
}: HTMLAttributes<HTMLElement> & { children: ReactNode }) {
  return (
    <article
      {...props}
      className={`rounded-xl border border-border bg-surface p-5 shadow-[0_10px_25px_-5px_rgba(15,23,42,0.08)] transition-all duration-200 ${className}`}
    >
      {children}
    </article>
  );
}
