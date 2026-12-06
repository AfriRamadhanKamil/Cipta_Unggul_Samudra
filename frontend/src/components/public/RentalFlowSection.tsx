const steps = [
  ["01", "Pilih alat dan wilayah", "Tentukan Crane atau Forklift serta area proyek."],
  ["02", "Isi data di WhatsApp Bot", "Jawab pertanyaan kebutuhan sewa melalui WhatsApp."],
  ["03", "Verifikasi dan persetujuan", "Admin memeriksa jadwal dan mengonfirmasi penawaran."],
  ["04", "Pengiriman unit", "Armada dikirim sesuai jadwal yang telah disepakati."],
];

export function RentalFlowSection() {
  return (
    <section id="alur-sewa" className="scroll-mt-20 py-16 sm:py-20">
      <div className="mx-auto max-w-screen-xl px-4 sm:px-6">
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-status-warning">Mudah dan terarah</p>
        <h2 className="mt-2 text-3xl font-extrabold text-brand-primary sm:text-4xl">Alur sewa alat berat</h2>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([number, title, description]) => (
            <li key={number} className="rounded-xl border border-border p-5">
              <span className="text-3xl font-black text-status-warning">{number}</span>
              <h3 className="mt-4 font-bold text-brand-primary">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-text-muted">{description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
