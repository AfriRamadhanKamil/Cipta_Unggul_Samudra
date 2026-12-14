"use client";

import Link from "next/link";
import { MapPin, Phone } from "lucide-react";
import type { AreaItem } from "@/types/catalog.types";
import { useBusinessWhatsappUrl } from "@/components/public/RentalInquiryFlow";

export function PublicFooter({ areas }: { areas: AreaItem[] }) {
  const branches = areas.filter((area) => !area.is_main_coverage && area.external_url);
  const whatsappLink = useBusinessWhatsappUrl("Halo Admin, saya ingin bertanya mengenai sewa alat berat.");

  return (
    <footer className="bg-brand-primary py-12 text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <p className="text-xl font-extrabold">PT. Cipta Unggul Lintas Samudra</p>
          <p className="mt-3 max-w-sm text-sm leading-6 text-white/70">
            Penyedia layanan penyewaan crane, forklift, foco crane, dan forklift elektrik untuk
            kebutuhan konstruksi, industri, logistik, pergudangan, dan pemindahan mesin.
          </p>
        </div>
        <div>
          <h2 className="font-bold">Hubungi kami</h2>
          {whatsappLink ? (
            <a
              href={whatsappLink}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex min-h-[44px] items-center gap-2 text-sm text-white/80 hover:text-brand-accent"
            >
              <Phone aria-hidden="true" size={17} /> WhatsApp resmi
            </a>
          ) : (
            <p className="mt-3 text-sm text-white/70">Nomor WhatsApp belum diatur.</p>
          )}
          <p className="mt-2 flex items-start gap-2 text-sm leading-6 text-white/70">
            <MapPin aria-hidden="true" className="mt-1 shrink-0" size={17} />
            Alamat pool / garasi dikonfirmasi saat konsultasi.
          </p>
        </div>
        <div>
          <h2 className="font-bold">Tautan cabang</h2>
          {branches.length ? (
            <ul className="mt-2">
              {branches.map((area) => (
                <li key={area.id}>
                  <a
                    href={area.external_url ?? "#"}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center text-sm text-white/70 hover:text-brand-accent"
                  >
                    {area.name}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-white/70">Informasi cabang akan segera tersedia.</p>
          )}
        </div>
      </div>
      <div className="mx-auto mt-8 flex max-w-7xl flex-wrap items-center justify-between gap-3 border-t border-white/15 px-4 pt-5 text-xs text-white/60 sm:px-6 lg:px-8">
        <span>© {new Date().getFullYear()} PT. Cipta Unggul Lintas Samudra</span>
        <Link href="/admin/login" className="inline-flex min-h-[44px] items-center hover:text-white">
          Login admin
        </Link>
      </div>
    </footer>
  );
}
