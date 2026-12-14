"use client";

import { ArrowDown, ArrowUpRight, Clock3, ShieldCheck } from "lucide-react";
import { useBusinessWhatsappUrl, useRentalInquiry } from "@/components/public/RentalInquiryFlow";

export function HeroSection() {
  const openInquiry = useRentalInquiry();
  const chatUrl = useBusinessWhatsappUrl("Halo Admin, saya ingin konsultasi sewa alat berat.");
  return (
    <section className="relative isolate overflow-hidden bg-brand-primary text-white">
      <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-20 [background-image:linear-gradient(rgba(255,255,255,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.06)_1px,transparent_1px)] [background-size:48px_48px]" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[7fr_5fr] lg:items-center lg:px-8 lg:py-20">
        <div>
          <p className="mb-5 inline-flex items-center gap-2 border-l-4 border-brand-accent pl-3 text-xs font-bold uppercase tracking-[0.16em] text-brand-accent">
            MARKETING FAJAR · BANDUNG DAN SEKITARNYA
          </p>
          <h1 className="max-w-3xl text-[30px] font-extrabold leading-[1.15] text-white sm:text-[44px]">
            Sewa Crane dan Forklift Bandung.
          </h1>
          <p className="mt-5 max-w-2xl text-[15px] leading-7 text-white/75 sm:text-base">
            Butuh sewa crane dan forklift Bandung untuk gudang, pabrik, atau proyek konstruksi?
            Diskusikan kebutuhan bongkar muat, lifting, serta pemindahan mesin bersama Pak Fajar.
            Kirim titik proyek, berat beban, dan jadwal agar pilihan unit serta biaya mobilisasi dapat diperiksa.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => openInquiry()}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-accent px-5 text-sm font-bold text-brand-primary transition-all duration-200 hover:bg-brand-accent-strong"
            >
              Konsultasi kebutuhan unit ↗
            </button>
            <a
              href={chatUrl ?? undefined}
              target="_blank"
              rel="noreferrer"
              aria-disabled={!chatUrl}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-white/35 px-5 text-sm font-semibold text-white transition-all duration-200 hover:bg-white hover:text-brand-primary"
            >
              {chatUrl ? "Tanya via chat" : "WhatsApp belum diatur"} <ArrowUpRight aria-hidden="true" size={18} />
            </a>
          </div>
          <a href="#katalog" className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-white/70 underline decoration-white/30 underline-offset-4 hover:text-brand-accent">
            Lewati form, chat Pak Fajar langsung <ArrowDown aria-hidden="true" size={16} />
          </a>
          <p className="mt-5 max-w-xl text-xs leading-5 text-white/60">
            Unit dan jadwal mengikuti konfirmasi marketing. Kapasitas kerja disesuaikan dengan beban,
            akses, dan kondisi lokasi.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <span className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 text-sm">
              <ShieldCheck aria-hidden="true" size={18} /> Operator SIO & armada SILO
            </span>
            <span className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 text-sm">
              <Clock3 aria-hidden="true" size={18} /> Layanan 24 jam
            </span>
          </div>
        </div>
        <div className="grid gap-5 rounded-2xl border border-white/15 bg-brand-primary-strong/80 p-6 shadow-2xl shadow-black/10 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-accent">
            KONSULTASI KEBUTUHAN UNIT
          </p>
          <p className="text-2xl font-bold leading-tight text-white">Ceritakan kebutuhan proyek Anda.</p>
          <p className="text-sm leading-6 text-white/70">
            Isi singkat, lalu lanjutkan ke WhatsApp Pak Fajar. Unit yang dibutuhkan, lokasi proyek,
            perkiraan durasi, tanggal, dan detail pekerjaan dibawa ke WhatsApp.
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
