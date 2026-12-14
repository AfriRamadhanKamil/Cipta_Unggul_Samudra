"use client";

import { useEffect, useRef, useState } from "react";
import { InputField } from "@/components/ui/InputField";
import type { AreaItem } from "@/types/catalog.types";

const officeLocation = { lat: -6.9469967, lng: 107.637132 };
const mapsApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";
let mapsApiPromise: Promise<void> | null = null;

export interface ProjectLocation {
  address: string;
  latitude: number | null;
  longitude: number | null;
  distanceKm: number | null;
  areaId: string;
}

function loadMapsApi(): Promise<void> {
  if (typeof google !== "undefined" && google.maps?.places) return Promise.resolve();
  if (mapsApiPromise) return mapsApiPromise;

  mapsApiPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(mapsApiKey)}&libraries=places&language=id&region=ID&loading=async`;
    script.async = true;
    script.dataset.googleMapsApi = "true";
    script.onload = () => resolve();
    script.onerror = () => {
      mapsApiPromise = null;
      reject(new Error("Google Maps gagal dimuat. Periksa API key dan izin API."));
    };
    document.head.appendChild(script);
  });
  return mapsApiPromise;
}

function findAreaId(place: google.maps.places.PlaceResult, areas: AreaItem[]) {
  const searchText = [
    place.formatted_address,
    ...(place.address_components ?? []).flatMap((component) => [
      component.long_name,
      component.short_name,
    ]),
  ]
    .filter(Boolean)
    .join(" ")
    .toLocaleLowerCase("id");
  return (
    areas.find((area) => searchText.includes(area.name.toLocaleLowerCase("id")))?.id ?? ""
  );
}

async function getDrivingDistanceKm(destination: google.maps.LatLng) {
  const service = new google.maps.DirectionsService();
  const result = await service.route({
    origin: officeLocation,
    destination,
    travelMode: google.maps.TravelMode.DRIVING,
  });
  const meters = result.routes[0]?.legs.reduce(
    (total, leg) => total + (leg.distance?.value ?? 0),
    0,
  );
  if (!meters) throw new Error("Rute berkendara ke lokasi belum tersedia.");
  return Math.round((meters / 1000) * 100) / 100;
}

export function GoogleMapsAddressInput({
  value,
  areas,
  onAddressChange,
  onLocationChange,
}: {
  value: string;
  areas: AreaItem[];
  onAddressChange: (address: string) => void;
  onLocationChange: (location: ProjectLocation) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [mapsError, setMapsError] = useState<string | null>(null);
  const [isLoadingRoute, setIsLoadingRoute] = useState(false);

  useEffect(() => {
    if (!mapsApiKey || !inputRef.current) return;
    let active = true;
    let listener: google.maps.MapsEventListener | null = null;
    loadMapsApi()
      .then(() => {
        if (!active || !inputRef.current) return;
        const autocomplete = new google.maps.places.Autocomplete(inputRef.current, {
          fields: ["address_components", "formatted_address", "geometry"],
          types: ["geocode"],
          componentRestrictions: { country: "id" },
        });
        listener = autocomplete.addListener("place_changed", () => {
          const place = autocomplete.getPlace();
          const point = place.geometry?.location;
          const address = place.formatted_address ?? "";
          if (!point || !address) {
            setMapsError("Pilih alamat dari saran Google Maps agar area dan jarak dapat dihitung.");
            return;
          }
          onAddressChange(address);
          setMapsError(null);
          setIsLoadingRoute(true);
          void getDrivingDistanceKm(point)
            .then((distanceKm) => {
              if (!active) return;
              onLocationChange({
                address,
                latitude: point.lat(),
                longitude: point.lng(),
                distanceKm,
                areaId: findAreaId(place, areas),
              });
            })
            .catch((reason: unknown) => {
              if (!active) return;
              setMapsError(reason instanceof Error ? reason.message : "Jarak rute tidak dapat dihitung.");
              onLocationChange({
                address,
                latitude: point.lat(),
                longitude: point.lng(),
                distanceKm: null,
                areaId: findAreaId(place, areas),
              });
            })
            .finally(() => {
              if (active) setIsLoadingRoute(false);
            });
        });
      })
      .catch((reason: unknown) => {
        if (active) {
          setMapsError(reason instanceof Error ? reason.message : "Google Maps tidak tersedia.");
        }
      });

    return () => {
      active = false;
      listener?.remove();
    };
  }, [areas, onAddressChange, onLocationChange]);

  return (
    <div className="grid gap-1.5">
      <InputField
        ref={inputRef}
        label="Lokasi proyek"
        required
        autoComplete="street-address"
        value={value}
        onChange={(event) => {
          onAddressChange(event.target.value);
          onLocationChange({
            address: event.target.value,
            latitude: null,
            longitude: null,
            distanceKm: null,
            areaId: "",
          });
        }}
        placeholder="Cari alamat proyek di Google Maps"
      />
      {isLoadingRoute && <p className="text-xs text-text-muted">Menghitung jarak rute…</p>}
      {!mapsApiKey && (
        <p className="text-xs text-status-warning">
          Google Maps belum dikonfigurasi. Isi alamat dan area secara manual; jarak towing belum dapat dihitung.
        </p>
      )}
      {mapsError && <p role="status" className="text-xs text-status-warning">{mapsError}</p>}
    </div>
  );
}
