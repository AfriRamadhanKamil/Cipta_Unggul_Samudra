import { BadgeCheck, ShieldCheck, Timer } from "lucide-react";

const commitments = [
  { title: "Operator bersertifikat SIO", icon: BadgeCheck },
  { title: "Armada berizin SILO", icon: ShieldCheck },
  { title: "Layanan dan dukungan 24 jam", icon: Timer },
];

export function CompanyProfileSection() {
  return (
    <section className="bg-brand-primary py-16 text-white sm:py-20">
      <div className="mx-auto grid max-w-screen-xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_1fr] lg:items-center">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-brand-accent">Tentang perusahaan</p>
          <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">
            Mitra kerja yang mengutamakan keselamatan dan kepastian.
          </h2>
          <p className="mt-5 leading-7 text-white/75">
            PT. Cipta Unggul Lintas Samudra membantu kebutuhan sewa alat berat dengan
            komunikasi yang jelas, perencanaan armada, dan dukungan operator berpengalaman.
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
