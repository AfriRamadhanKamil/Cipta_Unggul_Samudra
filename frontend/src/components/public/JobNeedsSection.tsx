import { Boxes, Factory, Warehouse } from "lucide-react";
import { Card } from "@/components/ui/Card";

const needs = [
  {
    title: "Gudang & Bongkar Muat",
    description: "Pindahkan material dan barang dengan Forklift yang sesuai kapasitas kerja.",
    icon: Warehouse,
  },
  {
    title: "Konstruksi & Lifting",
    description: "Dukungan Crane untuk pekerjaan pengangkatan dan pemasangan di proyek.",
    icon: Boxes,
  },
  {
    title: "Industri & Pemindahan Mesin",
    description: "Rencanakan perpindahan mesin dan peralatan industri bersama tim kami.",
    icon: Factory,
  },
];

export function JobNeedsSection() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-screen-xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-status-warning">Sesuai kebutuhan</p>
          <h2 className="mt-2 text-3xl font-extrabold text-brand-primary sm:text-4xl">
            Dukungan alat untuk pekerjaan penting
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
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
