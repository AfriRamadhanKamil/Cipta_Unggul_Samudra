import type { ReactNode } from "react";

export function PageHeading({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-extrabold text-brand-primary sm:text-3xl">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-text-muted">{description}</p>
      </div>
      {action}
    </div>
  );
}
