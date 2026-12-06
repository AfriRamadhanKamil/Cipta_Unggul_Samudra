import type { Metadata } from "next";
import { ClientProviders } from "@/components/ClientProviders";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sewa Crane & Forklift Bandung Raya | PT. Cipta Unggul Lintas Samudra",
  description:
    "Sewa Crane dan Forklift Bandung Raya dengan operator SIO, armada berizin SILO, dan layanan 24 jam.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}
