import { ArrowDown, ArrowUpRight, Clock3, ShieldCheck } from "lucide-react";
import { whatsappUrl } from "@/components/public/whatsapp";

export function HeroSection() {
  return (
    <section className="overflow-hidden bg-brand-primary text-white">
      <div className="mx-auto grid max-w-screen-xl gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:py-28">
        <div>
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm text-white/85">
            <span className="size-2 rounded-full bg-brand-accent" />
            Solusi alat berat Bandung Raya
          </p>
          <h1 className="max-w-3xl text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Angkat proyek Anda dengan armada yang tepat.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-white/75">
            Sewa Crane dan Forklift dengan operator bersertifikat SIO, armada berizin SILO,
            serta dukungan layanan 24 jam.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href={whatsappUrl("Halo Admin, saya ingin konsultasi sewa alat berat.")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-brand-accent px-5 font-bold text-brand-primary hover:brightness-95"
            >
              Konsultasi via WhatsApp <ArrowUpRight aria-hidden="true" size={18} />
            </a>
            <a
              href="#katalog"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-white/30 px-5 font-semibold text-white hover:bg-white/10"
            >
              Lihat katalog <ArrowDown aria-hidden="true" size={18} />
            </a>
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <span className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-white/10 px-3 text-sm">
              <ShieldCheck aria-hidden="true" size={18} /> Operator SIO & armada SILO
            </span>
            <span className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-white/10 px-3 text-sm">
              <Clock3 aria-hidden="true" size={18} /> Layanan 24 jam
            </span>
          </div>
        </div>
        <div className="grid gap-4 rounded-2xl border border-white/15 bg-white/5 p-6 sm:p-8">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-accent">
            Cakupan layanan
          </p>
          <p className="text-3xl font-bold leading-tight">Bandung Raya dan kota-kota sekitarnya.</p>
          <p className="text-white/70">
            Crane untuk kebutuhan lifting dan konstruksi, serta Forklift untuk gudang,
            bongkar muat, dan pemindahan mesin.
          </p>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-white/10 p-4">
              <p className="text-2xl font-extrabold text-brand-accent">Crane</p>
              <p className="mt-1 text-sm text-white/70">Kapasitas hingga 50 ton</p>
            </div>
            <div className="rounded-xl bg-white/10 p-4">
              <p className="text-2xl font-extrabold text-brand-accent">Forklift</p>
              <p className="mt-1 text-sm text-white/70">Kapasitas hingga 5 ton</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
