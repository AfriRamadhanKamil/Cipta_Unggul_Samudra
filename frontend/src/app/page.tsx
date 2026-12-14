import type { Metadata } from "next";
import { PublicHome } from "@/components/public/PublicHome";
import { getPublicCatalog } from "@/services/public_catalog.service";

const pageTitle = "Sewa Crane & Forklift Bandung – Fajar | PT. Cipta Unggul Lintas Samudra";
const pageDescription =
  "Sewa Crane dan Forklift Bandung untuk gudang, pabrik, atau proyek konstruksi. Konsultasi unit, berat beban, lokasi, jadwal, dan mobilisasi dengan Pak Fajar.";

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    type: "website",
    locale: "id_ID",
    siteName: "PT. Cipta Unggul Lintas Samudra",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: pageDescription,
  },
};

export default async function HomePage() {
  const catalog = await getPublicCatalog();
  return <PublicHome initial={catalog} />;
}
