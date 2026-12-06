export function whatsappUrl(message: string): string {
  const phone = process.env.NEXT_PUBLIC_WA_NUMBER ?? "6281234567890";
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
