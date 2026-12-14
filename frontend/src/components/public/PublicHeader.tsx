import Link from "next/link";
import Image from "next/image";

const links = [
  ["Unit", "#katalog"],
  ["Area", "#wilayah"],
  ["Perusahaan", "#perusahaan"],
];

export function PublicHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-brand-primary/95 backdrop-blur-md">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex min-h-11 items-center gap-3 text-white">
          <Image
            src="/logo-cipta-unggul.png"
            alt="Logo PT. Cipta Unggul Lintas Samudra"
            width={48}
            height={48}
            className="size-12 shrink-0 object-contain"
          />
          <span className="text-sm font-extrabold leading-tight sm:text-base">
            Cipta Unggul
            <span className="block text-[9px] font-semibold uppercase tracking-[0.16em] text-white/60">
              Lintas Samudra
            </span>
          </span>
        </Link>
        <nav aria-label="Navigasi website" className="hidden items-center gap-1 md:flex">
          {links.map(([label, href]) => (
            <a
              key={href}
              href={href}
              className="inline-flex min-h-11 shrink-0 items-center rounded-lg px-3 text-sm font-medium text-white/75 transition-colors hover:text-brand-accent"
            >
              {label}
            </a>
          ))}
          <a
            href="#katalog"
            className="ml-2 inline-flex h-11 items-center rounded-lg bg-brand-accent px-5 text-sm font-bold text-brand-primary transition-colors hover:bg-brand-accent-strong"
          >
            Konsultasi ↗
          </a>
        </nav>
        <a
          href="#katalog"
          className="inline-flex h-11 items-center rounded-lg bg-brand-accent px-4 text-sm font-bold text-brand-primary md:hidden"
        >
          Konsultasi
        </a>
      </div>
    </header>
  );
}
