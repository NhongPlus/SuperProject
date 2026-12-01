import { useEffect, useRef, useState } from 'react';
import { Alert, Text } from '@mantine/core';
import { hasGoogleMapsKey, loadGoogleMaps } from '../../lib/googleMaps';

export type PickedPlace = {
  name: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  mapsUrl: string | null;
};

type Props = { onPick: (place: PickedPlace) => void };

// Ô tìm địa điểm bằng Google Places. Chọn một gợi ý thì form tự điền tên, địa chỉ, tọa độ và link.
export function PlacePicker({ onPick }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const onPickRef = useRef(onPick);
  onPickRef.current = onPick;

  useEffect(() => {
    if (!hasGoogleMapsKey()) return;
    const host = hostRef.current;
    if (!host) return;
    let el: HTMLElement | null = null;
    let cancelled = false;

    const onSelect = async (ev: Event) => {
      const prediction = (ev as Event & { placePrediction?: { toPlace: () => unknown } }).placePrediction;
      if (!prediction) return;
      const place = prediction.toPlace() as {
        fetchFields: (o: { fields: string[] }) => Promise<unknown>;
        displayName?: string;
        formattedAddress?: string;
        location?: { lat: () => number; lng: () => number };
        googleMapsURI?: string;
      };
      await place.fetchFields({ fields: ['displayName', 'formattedAddress', 'location', 'googleMapsURI'] });
      onPickRef.current({
        name: place.displayName ?? '',
        address: place.formattedAddress ?? '',
        latitude: place.location ? place.location.lat() : null,
        longitude: place.location ? place.location.lng() : null,
        mapsUrl: place.googleMapsURI ?? null,
      });
    };

    loadGoogleMaps()
      .then(async (g) => {
        if (cancelled) return;
        const lib = (await g.maps.importLibrary('places')) as {
          PlaceAutocompleteElement: new (o: Record<string, unknown>) => HTMLElement;
        };
        if (cancelled) return;
        el = new lib.PlaceAutocompleteElement({});
        el.addEventListener('gmp-select', onSelect);
        host.appendChild(el);
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Không tải được Google Maps'));

    return () => {
      cancelled = true;
      el?.removeEventListener('gmp-select', onSelect);
      el?.remove();
    };
  }, []);

  if (!hasGoogleMapsKey()) {
    return (
      <Text fz="sm" c="dimmed">
        Chưa bật tìm địa điểm bằng Google Maps. Bạn nhập tên và địa chỉ bên dưới.
      </Text>
    );
  }

  return (
    <div>
      <Text fz="sm" fw={500} mb={4}>
        Tìm địa điểm trên Google Maps
      </Text>
      <div ref={hostRef} />
      {error && (
        <Alert color="red" mt="xs">
          {error}
        </Alert>
      )}
    </div>
  );
}
