"use client";

import { Boxes, Factory, Warehouse } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useRentalInquiry } from "@/components/public/RentalInquiryFlow";

const needs = [
  {
    title: "Gudang & distribusi",
    description: "Bongkar muat dan penataan barang. Perhatikan ukuran palet, tinggi rak, jalur kendaraan, dan ruang manuver unit.",
    icon: Warehouse,
  },
  {
    title: "Konstruksi & lifting",
    description: "Pengangkatan serta penempatan material. Jelaskan berat tiap angkatan, radius, tinggi kerja, dan kondisi area tumpuan.",
    icon: Boxes,
  },
  {
    title: "Industri & pemindahan mesin",
    description: "Pemindahan atau pemasangan mesin. Kirim dimensi, titik angkat, posisi awal/akhir, dan jalur pemindahan.",
    icon: Factory,
  },
];

export function JobNeedsSection() {
  const openInquiry = useRentalInquiry();
  return (
    <section className="py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-accent-strong">03 / Kebutuhan Pekerjaan</p>
          <h2 className="mt-2 text-2xl font-bold text-brand-primary sm:text-[32px] sm:leading-[1.25]">
            Dukungan alat untuk pekerjaan di Bandung.
          </h2>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {needs.map(({ title, description, icon: Icon }) => (
            <Card key={title} className="grid content-start gap-4">
              <span className="grid size-12 place-items-center rounded-xl bg-brand-accent text-brand-primary">
                <Icon aria-hidden="true" />
              </span>
              <h3 className="text-xl font-bold text-brand-primary">{title}</h3>
              <p className="leading-7 text-text-muted">{description}</p>
              <Button type="button" variant="secondary" onClick={() => openInquiry()}>
                Tanya alat yang sesuai
              </Button>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
