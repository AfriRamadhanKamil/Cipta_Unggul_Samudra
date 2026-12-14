import { BadgeCheck, ShieldCheck, Timer } from "lucide-react";

const commitments = [
  { title: "Operator bersertifikat SIO", icon: BadgeCheck },
  { title: "Armada berizin SILO", icon: ShieldCheck },
  { title: "Layanan dan dukungan 24 jam", icon: Timer },
];

export function CompanyProfileSection() {
  return (
    <section id="perusahaan" className="scroll-mt-20 bg-brand-primary py-12 text-white sm:py-16 lg:py-20">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_1fr] lg:items-center lg:px-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-accent">05 / Tentang Perusahaan</p>
          <h2 className="mt-2 text-2xl font-bold text-white sm:text-[32px] sm:leading-[1.25]">
            Peralatan yang sesuai. Pekerjaan lebih terencana.
          </h2>
          <p className="mt-5 leading-7 text-white/75">
            PT. Cipta Unggul Lintas Samudra menyediakan layanan penyewaan crane, forklift, foco crane,
            dan forklift elektrik untuk mendukung pekerjaan konstruksi, industri, logistik, pergudangan,
            serta pemindahan mesin.
          </p>
          <p className="mt-4 leading-7 text-white/75">
            Setiap pekerjaan memiliki kebutuhan berbeda. Diskusikan berat dan dimensi beban, ruang kerja,
            akses kendaraan, durasi, serta jadwal. Rincian unit, operator, mobilisasi, dan biaya menjadi
            bagian yang perlu diperiksa pada penawaran.
          </p>
        </div>
        <ul className="grid gap-3">
          {commitments.map(({ title, icon: Icon }) => (
            <li key={title} className="flex min-h-16 items-center gap-4 rounded-xl border border-white/15 bg-white/5 px-5">
              <Icon aria-hidden="true" className="shrink-0 text-brand-accent" />
              <span className="font-semibold">{title}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
