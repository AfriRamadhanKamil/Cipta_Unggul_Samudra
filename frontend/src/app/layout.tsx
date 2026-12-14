import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { ClientProviders } from "@/components/ClientProviders";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
});

export const metadata: Metadata = {
  title: "Sewa Crane & Forklift Bandung – Fajar | PT. Cipta Unggul Lintas Samudra",
  description:
    "Sewa Crane dan Forklift Bandung untuk gudang, pabrik, dan proyek konstruksi. Konsultasi kebutuhan bongkar muat, lifting, dan pemindahan mesin dengan Pak Fajar.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${inter.variable} ${plusJakartaSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}
