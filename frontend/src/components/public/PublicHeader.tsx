import Link from "next/link";

const links = [
  ["Katalog", "#katalog"],
  ["Wilayah", "#wilayah"],
  ["Alur Sewa", "#alur-sewa"],
  ["Galeri", "#galeri"],
  ["FAQ", "#faq"],
];

export function PublicHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur">
      <div className="mx-auto flex min-h-16 max-w-screen-xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6">
        <Link href="/" className="min-h-[44px] content-center text-sm font-extrabold leading-tight text-brand-primary sm:text-base">
          Cipta Unggul
          <span className="block text-[10px] font-medium uppercase tracking-[0.12em] text-text-muted">
            Lintas Samudra
          </span>
        </Link>
        <nav aria-label="Navigasi website" className="flex max-w-full items-center gap-1 overflow-x-auto">
          {links.map(([label, href]) => (
            <a
              key={href}
              href={href}
              className="inline-flex min-h-[44px] shrink-0 items-center rounded-lg px-3 text-sm font-medium text-text-muted hover:bg-surface-muted hover:text-brand-primary"
            >
              {label}
            </a>
          ))}
          <Link
            href="/admin/login"
            className="inline-flex min-h-[44px] shrink-0 items-center rounded-lg bg-brand-primary px-4 text-sm font-semibold text-white hover:bg-brand-primary-strong"
          >
            Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}
