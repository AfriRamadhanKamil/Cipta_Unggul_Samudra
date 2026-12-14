"use client";

import { Button } from "@/components/ui/Button";
import { useRentalInquiry } from "@/components/public/RentalInquiryFlow";

const steps = [
  ["01", "Jelaskan kebutuhan", "Pilih unit, lokasi proyek, dan durasi. Tambahkan tanggal, berat serta dimensi beban, dan kondisi akses jika diketahui."],
  ["02", "Diskusi dengan Pak Fajar", "Lanjutkan ke WhatsApp dan tekan Kirim. Marketing memeriksa kebutuhan, pilihan unit, jadwal, dan mobilisasi."],
  ["03", "Sepakati lingkup", "Periksa rincian biaya, operator, bahan bakar, lembur, mobilisasi, rigging/attachment, serta dokumen yang dibutuhkan sebelum pemesanan."],
];

export function RentalFlowSection() {
  const openInquiry = useRentalInquiry();
  return (
    <section id="alur-sewa" className="scroll-mt-20 bg-surface py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-accent-strong">06 / Alur Penyewaan</p>
        <h2 className="mt-2 text-2xl font-bold text-brand-primary sm:text-[32px] sm:leading-[1.25]">Dari informasi ke penawaran.</h2>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {steps.map(([number, title, description]) => (
            <li key={number} className="rounded-xl border border-border p-5">
              <span className="text-3xl font-black text-status-warning">{number}</span>
              <h3 className="mt-4 font-bold text-brand-primary">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-text-muted">{description}</p>
            </li>
          ))}
        </ol>
        <div className="mt-6">
          <Button type="button" onClick={() => openInquiry()}>Mulai isi form sewa</Button>
        </div>
      </div>
    </section>
  );
}
