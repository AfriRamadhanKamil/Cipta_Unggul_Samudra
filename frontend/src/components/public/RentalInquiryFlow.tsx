"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { AlertTriangle, MessageCircle, PackageCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { InputField } from "@/components/ui/InputField";
import { Modal } from "@/components/ui/Modal";
import { SelectField } from "@/components/ui/SelectField";
import { TextareaField } from "@/components/ui/TextareaField";
import { getApiErrorMessage } from "@/lib/api_client";
import { orderService, unitService } from "@/services/api.service";
import type { AreaItem, UnitItem } from "@/types/catalog.types";
import type { CreateOrderPayload, RentalDuration } from "@/types/order.types";
import { useToast } from "@/components/ui/ToastProvider";
import { GoogleMapsAddressInput, type ProjectLocation } from "@/components/public/GoogleMapsAddressInput";
import { whatsappUrl } from "@/components/public/whatsapp";

interface InquiryOptions {
  unitId?: string;
  areaId?: string;
}

interface InquiryContextValue {
  openInquiry: (options?: InquiryOptions) => void;
  whatsappNumber: string;
}

const InquiryContext = createContext<InquiryContextValue | null>(null);

function localDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getRentalEndDate(
  startDate: string,
  duration: RentalDuration,
  count: number,
  jobEndDate: string,
) {
  if (!startDate) return "";
  if (duration === "per_job") return jobEndDate || startDate;
  const start = new Date(`${startDate}T00:00:00.000Z`);
  if (duration === "daily") start.setUTCDate(start.getUTCDate() + count - 1);
  if (duration === "weekly") start.setUTCDate(start.getUTCDate() + count * 7 - 1);
  if (duration === "monthly") {
    const firstOfNextMonth = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + count, 1));
    firstOfNextMonth.setUTCDate(firstOfNextMonth.getUTCDate() - 1);
    return localDateString(
      new Date(
        firstOfNextMonth.getUTCFullYear(),
        firstOfNextMonth.getUTCMonth(),
        firstOfNextMonth.getUTCDate(),
      ),
    );
  }
  return start.toISOString().slice(0, 10);
}

function rentalLabel(duration: RentalDuration) {
  return {
    daily: "Harian",
    weekly: "Mingguan",
    monthly: "Bulanan",
    per_job: "Satu pekerjaan",
  }[duration];
}

function RentalInquiryForm({
  units,
  areas,
  initial,
  whatsappNumber,
  onClose,
}: {
  units: UnitItem[];
  areas: AreaItem[];
  initial: InquiryOptions;
  whatsappNumber: string;
  onClose: () => void;
}) {
  const toast = useToast();
  const localAreas = areas.filter((area) => area.is_main_coverage);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [unitId, setUnitId] = useState(initial.unitId ?? "");
  const [areaId, setAreaId] = useState(initial.areaId ?? "");
  const [location, setLocation] = useState<ProjectLocation>({
    address: "",
    latitude: null,
    longitude: null,
    distanceKm: null,
    areaId: initial.areaId ?? "",
  });
  const [startDate, setStartDate] = useState("");
  const [duration, setDuration] = useState<RentalDuration>("daily");
  const [durationCount, setDurationCount] = useState("1");
  const [jobEndDate, setJobEndDate] = useState(startDate);
  const [quantity, setQuantity] = useState("1");
  const [loadTons, setLoadTons] = useState("");
  const [liftHeight, setLiftHeight] = useState("");
  const [requestRecommendation, setRequestRecommendation] = useState(false);
  const [loadDimensions, setLoadDimensions] = useState("");
  const [liftRadius, setLiftRadius] = useState("");
  const [accessConditions, setAccessConditions] = useState("");
  const [workingHours, setWorkingHours] = useState("");
  const [availabilityResult, setAvailabilityResult] = useState<{
    key: string;
    units: UnitItem[];
  } | null>(null);
  const [availabilityErrorResult, setAvailabilityErrorResult] = useState<{
    key: string;
    message: string;
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [createdOrderCode, setCreatedOrderCode] = useState("");
  const [whatsappLink, setWhatsappLink] = useState("");
  const [locationError, setLocationError] = useState("");
  const endDate = getRentalEndDate(
    startDate,
    duration,
    Math.max(1, Number(durationCount) || 1),
    jobEndDate,
  );
  const availabilityKey = startDate && endDate ? `${startDate}:${endDate}` : "";
  const currentAvailability =
    availabilityKey && availabilityResult?.key === availabilityKey
      ? availabilityResult.units
      : null;
  const availabilityError =
    availabilityErrorResult?.key === availabilityKey
      ? availabilityErrorResult.message
      : null;
  const unitsWithAvailability = currentAvailability ?? units;
  const hasRequirements = Boolean(loadTons || liftHeight);
  const compatibleUnits = useMemo(
    () =>
      unitsWithAvailability.filter((unit) => {
        const tonnageFits =
          !loadTons ||
          (unit.capacity_tons !== null && unit.capacity_tons >= Number(loadTons));
        const heightFits =
          !liftHeight ||
          (unit.max_lift_height_m !== null && unit.max_lift_height_m >= Number(liftHeight));
        return tonnageFits && heightFits;
      }),
    [liftHeight, loadTons, unitsWithAvailability],
  );
  const availableMatches = currentAvailability
    ? compatibleUnits.filter((unit) => (unit.available_quantity ?? 0) > 0)
    : compatibleUnits;
  const effectiveUnitId =
    hasRequirements && !availableMatches.some((unit) => unit.id === unitId)
      ? availableMatches[0]?.id ?? ""
      : unitId;
  const selectedUnit = units.find((unit) => unit.id === effectiveUnitId);
  const selectedAvailableUnit = unitsWithAvailability.find((unit) => unit.id === effectiveUnitId);
  const remainingQuantity = selectedAvailableUnit?.available_quantity;

  const onAddressChange = useCallback((address: string) => {
    setLocation((current) => ({ ...current, address, latitude: null, longitude: null, distanceKm: null }));
    setLocationError("");
  }, []);

  const onLocationChange = useCallback((nextLocation: ProjectLocation) => {
    setLocation(nextLocation);
    if (nextLocation.areaId) setAreaId(nextLocation.areaId);
  }, []);

  useEffect(() => {
    if (!availabilityKey || endDate < startDate) return;
    let active = true;
    unitService
      .availability(startDate, endDate)
      .then((result) => {
        if (active) {
          setAvailabilityResult({ key: availabilityKey, units: result });
          setAvailabilityErrorResult(null);
        }
      })
      .catch((reason: unknown) => {
        if (active) {
          setAvailabilityErrorResult({
            key: availabilityKey,
            message: getApiErrorMessage(reason),
          });
        }
      });
    return () => {
      active = false;
    };
  }, [availabilityKey, startDate, endDate]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !phone.trim() || !areaId || !location.address.trim()) {
      toast.error("Lengkapi nama, nomor WhatsApp, area, dan lokasi proyek.");
      return;
    }
    if (duration === "per_job" && endDate < startDate) {
      toast.error("Tanggal selesai pekerjaan tidak boleh sebelum tanggal mulai.");
      return;
    }
    if (effectiveUnitId && remainingQuantity !== undefined && Number(quantity) > remainingQuantity) {
      toast.error("Jumlah unit melebihi ketersediaan pada tanggal tersebut.");
      return;
    }
    if (!effectiveUnitId && !requestRecommendation) {
      toast.error("Pilih unit yang tersedia atau minta rekomendasi alat.");
      return;
    }
    if (location.latitude === null || location.longitude === null) {
      setLocationError("Pilih alamat dari saran Google Maps atau pastikan area proyek dipilih manual.");
    }

    const answers: CreateOrderPayload["answers"] = [];
    const addAnswer = (label: string, value: string) => {
      if (!value.trim()) return;
      answers.push({
        step_order: answers.length + 1,
        field_label_snapshot: label,
        question_text_snapshot: label,
        answer_text: value.trim(),
      });
    };
    addAnswer("Tonase beban", loadTons ? `${loadTons} ton` : "");
    addAnswer("Ketinggian angkat", liftHeight ? `${liftHeight} meter` : "");
    addAnswer("Dimensi beban", loadDimensions);
    addAnswer("Radius kerja", liftRadius);
    addAnswer("Kondisi akses proyek", accessConditions);
    addAnswer("Jam kerja", workingHours);
    if (requestRecommendation) addAnswer("Permintaan rekomendasi", "Pelanggan meminta rekomendasi alat.");

    const payload: CreateOrderPayload = {
      customer_name: name.trim(),
      customer_phone: phone.trim(),
      unit_id: effectiveUnitId || null,
      area_id: areaId,
      scheduled_date: startDate,
      scheduled_end_date: endDate,
      duration_type: duration,
      duration_count: duration === "per_job" ? 1 : Math.max(1, Number(durationCount) || 1),
      quantity: Math.max(1, Number(quantity) || 1),
      project_location: location.address.trim(),
      project_latitude: location.latitude,
      project_longitude: location.longitude,
      distance_km: location.distanceKm,
      answers,
    };
    const pendingWindow = window.open("", "_blank");
    setIsSaving(true);
    try {
      const order = await orderService.createPublic(payload, crypto.randomUUID());
      const message = [
        `Halo Admin, saya baru mengirim permintaan sewa ${order.order_code}.`,
        `Nama: ${payload.customer_name}`,
        `Unit: ${selectedUnit?.name ?? "Mohon rekomendasi alat"}`,
        `Area: ${localAreas.find((area) => area.id === areaId)?.name ?? "Belum terpetakan"}`,
        `Lokasi: ${payload.project_location}`,
        `Tanggal: ${payload.scheduled_date} sampai ${payload.scheduled_end_date}`,
      ].join("\n");
      const chatLink = whatsappUrl(message, whatsappNumber) ?? "";
      setCreatedOrderCode(order.order_code);
      setWhatsappLink(chatLink);
      if (pendingWindow && chatLink) pendingWindow.location.href = chatLink;
      else pendingWindow?.close();
      toast.success("Permintaan tersimpan dengan status menunggu.");
    } catch (reason: unknown) {
      pendingWindow?.close();
      toast.error(getApiErrorMessage(reason));
    } finally {
      setIsSaving(false);
    }
  }

  if (createdOrderCode) {
    return (
      <div className="grid gap-4">
        <div className="flex items-start gap-3 rounded-xl bg-status-success/10 p-4">
          <PackageCheck aria-hidden="true" className="mt-1 shrink-0 text-status-success" />
          <div>
            <p className="font-semibold">Pesanan {createdOrderCode} tersimpan.</p>
            <p className="mt-1 text-sm text-text-muted">
              Status menunggu; ketersediaan unit belum dikurangi sampai pesanan disetujui admin.
            </p>
          </div>
        </div>
        {whatsappLink ? (
          <a
            href={whatsappLink}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-whatsapp px-4 font-semibold text-white transition-colors hover:bg-whatsapp-hover"
          >
            <MessageCircle aria-hidden="true" size={18} />
            Lanjutkan ke WhatsApp
          </a>
        ) : (
          <p role="status" className="text-sm text-text-muted">
            Nomor WhatsApp bisnis belum tersedia. Permintaan Anda tetap tersimpan.
          </p>
        )}
        <Button type="button" variant="secondary" onClick={onClose}>Tutup</Button>
      </div>
    );
  }

  return (
    <form className="grid max-h-[72vh] gap-4 overflow-y-auto pr-1" onSubmit={(event) => void submit(event)}>
      <div className="grid gap-4 sm:grid-cols-2">
        <InputField label="Nama pelanggan" required value={name} onChange={(event) => setName(event.target.value)} />
        <InputField
          label="Nomor WhatsApp"
          type="tel"
          required
          autoComplete="tel"
          placeholder="Contoh: 62812..."
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
        />
      </div>
      <SelectField
        label="Unit yang dibutuhkan"
        required={!requestRecommendation}
        value={effectiveUnitId}
        onChange={(event) => setUnitId(event.target.value)}
      >
        <option value="">Pilih unit / minta rekomendasi</option>
        {unitsWithAvailability.map((unit) => (
          <option key={unit.id} value={unit.id} disabled={unit.available_quantity === 0}>
            {unit.name}{unit.available_quantity === undefined ? "" : ` — tersedia ${unit.available_quantity}`}
          </option>
        ))}
      </SelectField>
      {hasRequirements && (
        <p className="flex items-start gap-2 rounded-lg bg-surface-muted p-3 text-sm text-text-muted">
          <AlertTriangle aria-hidden="true" className="mt-0.5 shrink-0 text-status-warning" size={17} />
          Rekomendasi hanya membandingkan kapasitas dan tinggi angkat yang diinput admin; operator tetap harus memverifikasi konfigurasi/radius lifting.
        </p>
      )}
      {hasRequirements && availableMatches.length > 0 && (
        <p className="text-sm text-status-success">
          Unit disesuaikan ke {availableMatches.find((unit) => unit.id === effectiveUnitId)?.name ?? availableMatches[0].name} berdasarkan spesifikasi.
        </p>
      )}
      {hasRequirements && availableMatches.length === 0 && (
        <p role="status" className="text-sm text-status-warning">
          Belum ada unit dengan data spesifikasi yang memenuhi kebutuhan. Tandai minta rekomendasi agar admin meninjau.
        </p>
      )}
      <label className="flex min-h-[44px] items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={requestRecommendation}
          onChange={(event) => setRequestRecommendation(event.target.checked)}
          className="size-5 accent-brand-primary"
        />
        Saya belum tahu unit yang tepat dan ingin rekomendasi admin
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <InputField
          label="Perkiraan tonase beban (ton)"
          type="number"
          min="0.01"
          step="0.01"
          value={loadTons}
          onChange={(event) => setLoadTons(event.target.value)}
        />
        <InputField
          label="Ketinggian angkat (meter)"
          type="number"
          min="0.01"
          step="0.01"
          value={liftHeight}
          onChange={(event) => setLiftHeight(event.target.value)}
        />
      </div>
      <SelectField
        label="Area proyek"
        required
        value={areaId}
        onChange={(event) => setAreaId(event.target.value)}
      >
        <option value="">Pilih kota/area layanan</option>
        {localAreas.map((area) => <option key={area.id} value={area.id}>{area.name}</option>)}
      </SelectField>
      <GoogleMapsAddressInput
        value={location.address}
        areas={localAreas}
        onAddressChange={onAddressChange}
        onLocationChange={onLocationChange}
      />
      {locationError && <p role="alert" className="text-sm text-status-warning">{locationError}</p>}
      {location.distanceKm !== null && (
        <p className="text-sm text-text-muted">Jarak rute satu arah dari pool: {location.distanceKm} km.</p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <InputField
          label="Tanggal mulai sewa"
          type="date"
          required
          value={startDate}
          onChange={(event) => setStartDate(event.target.value)}
        />
        <SelectField label="Durasi sewa" value={duration} onChange={(event) => setDuration(event.target.value as RentalDuration)}>
          <option value="daily">Harian</option>
          <option value="weekly">Mingguan</option>
          <option value="monthly">Bulanan</option>
          <option value="per_job">Satu pekerjaan</option>
        </SelectField>
      </div>
      {duration === "per_job" ? (
        <InputField
          label="Perkiraan tanggal selesai pekerjaan"
          type="date"
          required
          min={startDate}
          value={jobEndDate || startDate}
          onChange={(event) => setJobEndDate(event.target.value)}
        />
      ) : (
        <InputField
          label={`Jumlah periode ${rentalLabel(duration).toLocaleLowerCase("id")}`}
          type="number"
          min={1}
          max={365}
          required
          value={durationCount}
          onChange={(event) => setDurationCount(event.target.value)}
        />
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <InputField
          label="Jumlah unit"
          type="number"
          min={1}
          max={remainingQuantity ?? 100}
          required
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
        />
        <div className="grid content-center text-sm text-text-muted">
          {availabilityError ? (
            <span role="alert">{availabilityError}</span>
          ) : remainingQuantity !== undefined ? (
            <span>Tersedia pada tanggal tersebut: {remainingQuantity} unit.</span>
          ) : (
            <span>Memeriksa ketersediaan untuk rentang tanggal pilihan.</span>
          )}
        </div>
      </div>
      <fieldset className="grid gap-4 rounded-lg border border-border p-4">
        <legend className="px-1 text-sm font-semibold">Detail pekerjaan (opsional)</legend>
        <InputField label="Berat dan dimensi beban" value={loadDimensions} onChange={(event) => setLoadDimensions(event.target.value)} />
        <InputField label="Radius kerja / tinggi" value={liftRadius} onChange={(event) => setLiftRadius(event.target.value)} />
        <TextareaField label="Kondisi akses proyek" value={accessConditions} onChange={(event) => setAccessConditions(event.target.value)} />
        <InputField label="Jam kerja yang direncanakan" value={workingHours} onChange={(event) => setWorkingHours(event.target.value)} />
      </fieldset>
      <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
        <Button type="button" variant="secondary" onClick={onClose}>Batal</Button>
        <Button
          type="submit"
          variant="whatsapp"
          isLoading={isSaving}
          disabled={Boolean(unitId && remainingQuantity !== undefined && remainingQuantity < Number(quantity))}
        >
          <MessageCircle aria-hidden="true" size={18} />
          Pesan via WhatsApp
        </Button>
      </div>
    </form>
  );
}

export function RentalInquiryProvider({
  units,
  areas,
  whatsappNumber,
  children,
}: {
  units: UnitItem[];
  areas: AreaItem[];
  whatsappNumber: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [initial, setInitial] = useState<InquiryOptions>({});
  const closeInquiry = useCallback(() => setOpen(false), []);
  const openInquiry = useCallback((options: InquiryOptions = {}) => {
    setInitial(options);
    setOpen(true);
  }, []);
  const contextValue = useMemo(
    () => ({ openInquiry, whatsappNumber }),
    [openInquiry, whatsappNumber],
  );

  return (
    <InquiryContext.Provider value={contextValue}>
      {children}
      <Modal open={open} title="Formulir permintaan sewa" onClose={closeInquiry} size="lg">
        {open && (
          <RentalInquiryForm
            key={`${initial.unitId ?? ""}:${initial.areaId ?? ""}`}
            units={units}
            areas={areas}
            whatsappNumber={whatsappNumber}
            initial={initial}
            onClose={closeInquiry}
          />
        )}
      </Modal>
    </InquiryContext.Provider>
  );
}

export function useRentalInquiry() {
  const context = useContext(InquiryContext);
  if (!context) throw new Error("useRentalInquiry harus digunakan di dalam RentalInquiryProvider.");
  return context.openInquiry;
}

export function useBusinessWhatsappUrl(message: string) {
  const context = useContext(InquiryContext);
  if (!context) throw new Error("useBusinessWhatsappUrl harus digunakan di dalam RentalInquiryProvider.");
  return whatsappUrl(message, context.whatsappNumber);
}
