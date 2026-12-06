import { MessageCircle } from "lucide-react";
import { whatsappUrl } from "@/components/public/whatsapp";

export function FloatingWaButton() {
  return (
    <a
      href={whatsappUrl("Halo Admin, saya ingin konsultasi mengenai layanan sewa alat berat.")}
      target="_blank"
      rel="noreferrer"
      aria-label="Hubungi admin melalui WhatsApp"
      className="fixed bottom-5 right-5 z-20 inline-flex min-h-[48px] min-w-[48px] items-center justify-center gap-2 rounded-full bg-status-success px-4 font-semibold text-white shadow-lg hover:brightness-95"
    >
      <MessageCircle aria-hidden="true" size={20} />
      <span className="hidden sm:inline">Chat WhatsApp</span>
    </a>
  );
}
