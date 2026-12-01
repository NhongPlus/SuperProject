// Nạp Google Maps JavaScript API khi cần chọn địa điểm.
// Cần biến môi trường VITE_GOOGLE_MAPS_KEY (khóa có bật Maps JavaScript API và Places API).
// Không có khóa thì hasGoogleMapsKey() = false và form chỉ nhập tay.

const KEY = import.meta.env.VITE_GOOGLE_MAPS_KEY as string | undefined;

export const hasGoogleMapsKey = (): boolean => !!KEY;

type ImportLibrary = (name: string) => Promise<Record<string, unknown>>;
type GoogleNamespace = { maps: { importLibrary: ImportLibrary } };

let loading: Promise<GoogleNamespace> | null = null;

export function loadGoogleMaps(): Promise<GoogleNamespace> {
  if (!KEY) return Promise.reject(new Error('Thiếu VITE_GOOGLE_MAPS_KEY'));
  if (loading) return loading;

  loading = new Promise<GoogleNamespace>((resolve, reject) => {
    const ready = () => {
      const g = (window as unknown as { google?: GoogleNamespace }).google;
      if (g?.maps?.importLibrary) resolve(g);
      else reject(new Error('Google Maps chưa sẵn sàng'));
    };
    const callbackName = '__vowsGmapsReady';
    (window as unknown as Record<string, () => void>)[callbackName] = ready;

    const script = document.createElement('script');
    script.src =
      `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(KEY)}` +
      `&v=weekly&loading=async&language=vi&region=VN&callback=${callbackName}`;
    script.async = true;
    script.onerror = () => {
      loading = null;
      reject(new Error('Không tải được Google Maps'));
    };
    document.head.appendChild(script);
  });
  return loading;
}
