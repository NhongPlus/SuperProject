import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';
import { fromSolar } from '../../shared/amlich';
import './style.css';

/* =====================================================================
 * MẪU: Vườn xanh
 * - Dữ liệu thiệp nằm trong `vuonXanhData` (dùng cho bản demo). Trang khách truyền dữ liệu thật qua prop `data`.
 * - Ảnh, mã QR để trống thì khung gạch chéo hiện ra. Thêm ảnh thì khung tự biến mất.
 * - Tham số URL: ?khach=Tên  ?intro=off  ?khung=an  ?theme=vows
 * ===================================================================== */

export interface VuonXanhGift {
  role: string;
  bank: string;
  account: string;
  holder: string;
  qrSrc?: string;
}

export interface VuonXanhWish {
  name: string;
  message: string;
  date: string;
}

export interface VuonXanhData {
  theme: 'reu' | 'vows';
  city: string;
  groom: { full: string; short: string; parents: [string, string]; address: string };
  bride: { full: string; short: string; parents: [string, string]; address: string };
  /** Lễ thành hôn, dạng "YYYY-MM-DDTHH:mm" */
  ceremonyIso: string;
  /** Tiệc cưới và giờ kết thúc, cùng dạng */
  partyIso: string;
  partyEndIso: string;
  arriveTime: string;
  venue: string;
  address: string;
  mapQuery: string;
  photos: string[];
  gifts: VuonXanhGift[];
  wishes: VuonXanhWish[];
  musicSrc?: string;
}

export const vuonXanhData: VuonXanhData = {
  theme: 'reu',
  city: 'Hà Nội',
  groom: { full: 'Nguyễn Minh Khoa', short: 'Minh Khoa', parents: ['Nguyễn Văn Hùng', 'Phạm Thị Thu'], address: '[Địa chỉ nhà trai], Hà Nội' },
  bride: { full: 'Trần Lan Chi', short: 'Lan Chi', parents: ['Trần Quốc Bảo', 'Lê Thị Hạnh'], address: '[Địa chỉ nhà gái], Hà Nội' },
  ceremonyIso: '2026-12-20T09:00',
  partyIso: '2026-12-20T17:30',
  partyEndIso: '2026-12-20T20:30',
  arriveTime: '17:00',
  venue: 'Trung tâm tiệc cưới [Tên địa điểm]',
  address: '[Số nhà, đường], Hà Nội',
  mapQuery: 'Hà Nội',
  photos: [],
  gifts: [
    { role: 'Chú rể', bank: '[Ngân hàng]', account: '[Số tài khoản]', holder: '[TÊN CHỦ TÀI KHOẢN]' },
    { role: 'Cô dâu', bank: '[Ngân hàng]', account: '[Số tài khoản]', holder: '[TÊN CHỦ TÀI KHOẢN]' },
  ],
  wishes: [
    { name: 'Gia đình cô Ngọc', message: 'Chúc hai cháu trăm năm hạnh phúc, luôn thương và hiểu nhau.', date: '18.11.2026' },
    { name: 'Bạn thân Hà My', message: 'Cuối cùng cũng đến ngày này rồi! Hạnh phúc thật nhiều nhé.', date: '17.11.2026' },
    { name: 'Anh Tuấn', message: 'Hai bạn đẹp đôi quá. Chúc nhà mình lúc nào cũng nhiều tiếng cười.', date: '15.11.2026' },
  ],
};

const WEEKDAYS = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
const WISH_IDEAS = [
  'Chúc hai bạn trăm năm hạnh phúc, luôn nắm tay nhau qua mọi mùa.',
  'Mừng ngày vui của hai bạn. Mong nhà mình lúc nào cũng đầy ắp tiếng cười.',
  'Chúc cô dâu chú rể thương nhau như ngày đầu, hiểu nhau hơn mỗi ngày.',
  'Cảm ơn vì đã mời mình đến chung vui. Chúc hai bạn bên nhau thật lâu, thật bình yên.',
  'Chúc gia đình nhỏ luôn ấm áp, thuận hòa và sớm đón tin vui.',
  'Hạnh phúc là được cùng nhau đi hết một đời. Chúc hai bạn như thế nhé!',
];
const SCHEDULE = [
  { time: '17:00', label: 'Đón khách', icon: 'i-door' },
  { time: '17:30', label: 'Khai tiệc', icon: 'i-heart' },
  { time: '17:45', label: 'Rót rượu, cắt bánh', icon: 'i-cake' },
  { time: '18:00', label: 'Dùng bữa', icon: 'i-dish' },
  { time: '20:30', label: 'Tiễn khách', icon: 'i-moon' },
];
const DRESS = [
  { color: '#3f5a3c', label: 'Xanh rêu' },
  { color: '#c9c2ad', label: 'Be' },
  { color: '#f3efe4', label: 'Trắng ngà' },
  { color: '#8fa38a', label: 'Xanh xám' },
];

// Bộ icon dùng chung trong thiệp, nhúng một lần ở đầu trang
const SPRITE = `
<symbol id="i-rings" viewBox="0 0 34 22"><circle cx="12" cy="11" r="8.2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="22" cy="11" r="8.2" fill="none" stroke="currentColor" stroke-width="1.8"/></symbol>
<symbol id="i-heart" viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></symbol>
<symbol id="i-cal" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></g></symbol>
<symbol id="i-nav" viewBox="0 0 24 24"><path d="M20 4 4 11l6.5 2.5L13 20l7-16Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></symbol>
<symbol id="i-pin" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z" stroke-linejoin="round"/><circle cx="12" cy="10" r="2.4"/></g></symbol>
<symbol id="i-door" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 20V8a6 6 0 0 1 12 0v12"/><path d="M3.5 20h17M14.5 13.5v1"/></g></symbol>
<symbol id="i-cake" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20.5h16M5 20.5v-6h14v6M7 14.5v-4h10v4M12 10.5V7.5"/><path d="M12 4.2c.8.8.8 1.8 0 2.4-.8-.6-.8-1.6 0-2.4Z"/></g></symbol>
<symbol id="i-dish" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 16.5h17M5.5 16.5a6.5 6.5 0 0 1 13 0M12 8V6.5M3.5 19.5h17"/></g></symbol>
<symbol id="i-moon" viewBox="0 0 24 24"><path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></symbol>
<symbol id="i-wand" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m4 20 11-11M13.5 7.5l3 3"/><path d="M18 3v3M16.5 4.5h3M20 9v2M19 10h2M10 3v2M9 4h2"/></g></symbol>
<symbol id="i-send" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 6l6 6-6 6"/></g></symbol>
<symbol id="i-gift" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18M12 9v11M12 9c-1.5-3-5-3.5-5-1.2C7 9 12 9 12 9Zm0 0c1.5-3 5-3.5 5-1.2C17 9 12 9 12 9Z"/></g></symbol>
<symbol id="i-copy" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/></g></symbol>
<symbol id="i-down" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></g></symbol>
<symbol id="i-close" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
<symbol id="i-prev" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-next" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-music" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></g></symbol>
`;

/* ---------- Tiện ích ---------- */

const pad = (n: number) => String(n).padStart(2, '0');
const enc = encodeURIComponent;
const prefersReduce = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

interface Moment {
  y: number;
  m: number;
  d: number;
  h: number;
  mi: number;
  weekday: string;
}

// Tách "YYYY-MM-DDTHH:mm" thành các phần, tính luôn thứ trong tuần
function parseIso(s: string): Moment {
  const [datePart = '', timePart = '00:00'] = s.split('T');
  const [y = 0, m = 1, d = 1] = datePart.split('-').map(Number);
  const [h = 0, mi = 0] = timePart.split(':').map(Number);
  return { y, m, d, h, mi, weekday: WEEKDAYS[new Date(y, m - 1, d).getDay()] ?? '' };
}

// Mã ngày giờ theo chuẩn iCalendar, múi giờ Việt Nam
const stamp = (t: Moment) => `${t.y}${pad(t.m)}${pad(t.d)}T${pad(t.h)}${pad(t.mi)}00`;

function lunarText(t: Moment): string {
  const L = fromSolar(t.d, t.m, t.y);
  return `Tức ngày ${L.day} tháng ${L.month}${L.leap ? ' nhuận' : ''} năm ${L.yearName}`;
}

// Bỏ dấu tiếng Việt, dùng cho nội dung chuyển khoản
function boDau(text: string): string {
  return text.normalize('NFD').replace(/\p{Mn}/gu, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
}

function today(): string {
  const t = new Date();
  return `${pad(t.getDate())}.${pad(t.getMonth() + 1)}.${t.getFullYear()}`;
}

function loadStored<T>(key: string): T[] {
  try {
    return JSON.parse(localStorage.getItem(key) ?? '[]') as T[];
  } catch {
    return [];
  }
}

// Lưu tạm trong trình duyệt (bản demo). Trình duyệt chặn lưu trữ thì bỏ qua.
function store(key: string, item: unknown) {
  try {
    const list = loadStored<unknown>(key);
    localStorage.setItem(key, JSON.stringify([item, ...list].slice(0, 50)));
  } catch {
    /* bỏ qua */
  }
}

function openDialog(dlg: HTMLDialogElement | null) {
  if (!dlg) return;
  if (!dlg.open) dlg.showModal();
  document.body.classList.add('vx-modal');
}

// Khi hộp thoại đóng: gỡ khóa cuộn của trang nếu không còn hộp thoại nào mở
function useDialogClose(ref: RefObject<HTMLDialogElement>, onClosed?: () => void) {
  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    const handler = () => {
      if (!document.querySelector('dialog[open]')) document.body.classList.remove('vx-modal');
      onClosed?.();
    };
    dlg.addEventListener('close', handler);
    return () => dlg.removeEventListener('close', handler);
  }, [ref, onClosed]);
}

/* ---------- Các khối giao diện ---------- */

function Sprite() {
  return <svg className="sprite" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" dangerouslySetInnerHTML={{ __html: SPRITE }} />;
}

function DayRow({ t }: { t: Moment }) {
  return (
    <div className="daterow">
      <span className="daterow__wd">{t.weekday}</span>
      <span className="daterow__d">{pad(t.d)}</span>
      <span className="daterow__m">
        Tháng <span>{pad(t.m)}</span>
      </span>
    </div>
  );
}

function Cover({ data, guest, onOpen }: { data: VuonXanhData; guest: string | null; onOpen: () => void }) {
  const c = parseIso(data.ceremonyIso);
  return (
    <div className="cover" id="cover" role="dialog" aria-modal="true" aria-labelledby="cover-names">
      <div className="slot slot--cover-bg" data-label="Ảnh nền màn mở thiệp · 1600×1000 (tùy chọn)" />
      <div className="cover__card">
        <div className="slot slot--cover-art" data-label="Hoa nền thẻ · PNG nền trong" />
        <span className="cover__seal">
          <svg width="34" height="22">
            <use href="#i-rings" />
          </svg>
        </span>
        <h1 className="cover__names" id="cover-names">
          {data.groom.short} <em>&amp;</em> {data.bride.short}
        </h1>
        <p className="cover__date">
          {pad(c.d)} · {pad(c.m)} · {c.y}
        </p>
        <p className="cover__guest">
          Thân mời <span>{guest || 'quý khách'}</span>
        </p>
        <button className="btn" type="button" onClick={onOpen}>
          Mở thiệp{' '}
          <svg width="18" height="18">
            <use href="#i-send" />
          </svg>
        </button>
      </div>
    </div>
  );
}

// Băng chuyền ảnh 3D. Kéo, vuốt, bấm nút hoặc phím mũi tên để chuyển. Bấm ảnh giữa để xem lớn.
function Album({ photos }: { photos: string[] }) {
  const slides: (string | null)[] = photos.length ? photos : Array.from({ length: 8 }, () => null);
  const count = slides.length;
  const photoList = photos;

  const [cur, setCur] = useState(0);
  const [drag, setDrag] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [visible, setVisible] = useState(false);
  const [lbIdx, setLbIdx] = useState(0);
  const [lbOpen, setLbOpen] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const lbRef = useRef<HTMLDialogElement>(null);
  const pausedUntil = useRef(0);
  const touchX = useRef<number | null>(null);

  const pause = () => {
    pausedUntil.current = Date.now() + 9000;
  };
  const closeLightbox = () => setLbOpen(false);
  useDialogClose(lbRef, closeLightbox);

  // Tự chuyển ảnh khi album đang hiện trên màn hình
  useEffect(() => {
    if (!visible || lbOpen || prefersReduce()) return;
    const id = window.setInterval(() => {
      if (Date.now() < pausedUntil.current || document.hidden) return;
      setCur((c) => (c + 1) % count);
    }, 4200);
    return () => window.clearInterval(id);
  }, [visible, lbOpen, count]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => setVisible(!!entries[0]?.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const step = (d: number) => {
    setCur((c) => (c + d + count) % count);
    pause();
  };

  const openPhoto = (p: number) => {
    setLbIdx(p);
    setLbOpen(true);
    openDialog(lbRef.current);
  };

  const shiftLightbox = (d: number) => setLbIdx((i) => (i + d + photoList.length) % photoList.length);

  // Kéo ngang: lắng nghe trên window để không mất sự kiện khi con trỏ ra ngoài khung
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const startX = e.clientX;
    const card = stageRef.current?.querySelector<HTMLElement>('.xoay__the');
    const w = (card?.offsetWidth ?? 1) * 0.62 || 1;
    let dx = 0;
    let moved = false;
    setDragging(true);
    pause();

    const onMove = (ev: PointerEvent) => {
      dx = ev.clientX - startX;
      if (Math.abs(dx) > 6) moved = true;
      if (moved) setDrag(dx / w);
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      setDragging(false);
      setDrag(0);
      if (!moved) return;
      stageRef.current?.setAttribute('data-moved', 'yes');
      let s = Math.round(-dx / w);
      if (s === 0 && Math.abs(dx) > 36) s = dx < 0 ? 1 : -1;
      if (s !== 0) setCur((c) => (c + s + count) % count);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const onStageClick = (e: ReactMouseEvent<HTMLDivElement>) => {
    // Vừa kéo xong thì không coi là bấm
    if (stageRef.current?.getAttribute('data-moved') === 'yes') {
      stageRef.current.removeAttribute('data-moved');
      return;
    }
    const card = (e.target as HTMLElement).closest<HTMLElement>('.xoay__the');
    if (!card) return;
    const i = Number(card.dataset.i);
    if (i === cur) {
      if (card.dataset.p !== undefined) openPhoto(Number(card.dataset.p));
    } else {
      setCur(i);
    }
    pause();
  };

  const onStageKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    }
    const target = e.target as HTMLElement;
    if ((e.key === 'Enter' || e.key === ' ') && target.classList.contains('xoay__the') && target.dataset.p !== undefined) {
      e.preventDefault();
      openPhoto(Number(target.dataset.p));
    }
  };

  return (
    <section className="sec sec--album" id="album" aria-labelledby="t-album">
      <div className="wrap">
        <p className="eyebrow eyebrow--center rv">Album ảnh</p>
        <h3 className="sec__title rv" id="t-album">
          Những ngày <em>thương nhau</em>
        </h3>
      </div>
      <div
        ref={stageRef}
        className="xoay rv"
        role="region"
        aria-roledescription="băng chuyền ảnh"
        aria-label="Album ảnh cưới, dùng phím mũi tên để chuyển ảnh"
        tabIndex={0}
        onPointerDown={onPointerDown}
        onClick={onStageClick}
        onKeyDown={onStageKey}
      >
        <div className="xoay__san">
          {slides.map((src, i) => {
            const o = (() => {
              let d = i - cur;
              if (d > count / 2) d -= count;
              if (d < -count / 2) d += count;
              return d + drag;
            })();
            const a = Math.abs(o);
            const hasPhoto = src !== null;
            const photoNo = slides.slice(0, i).filter((s) => s !== null).length;
            const style: CSSProperties = {
              transform: `translateX(${o * 62}%) translateZ(${-a * 160}px) rotateY(${-o * 32}deg)`,
              opacity: a > 2.2 ? 0 : a > 1.5 ? 0.5 : 1,
              filter: a > 0.05 ? `brightness(${1 - Math.min(a, 2) * 0.09}) saturate(${1 - Math.min(a, 2) * 0.2})` : 'none',
              zIndex: 100 - Math.round(a * 10),
              pointerEvents: a > 1.5 ? 'none' : 'auto',
              transition: dragging ? 'none' : undefined,
            };
            return (
              <figure
                key={i}
                className="xoay__the slot"
                data-label={`Ảnh ${i + 1}`}
                data-i={i}
                data-p={hasPhoto ? photoNo : undefined}
                role={hasPhoto ? 'button' : 'img'}
                aria-label={`Ảnh ${i + 1} trên ${count}${hasPhoto ? ', nhấn để xem lớn' : ' (chưa có ảnh)'}`}
                aria-hidden={a > 0.5}
                tabIndex={i === cur && hasPhoto ? 0 : -1}
                style={style}
              >
                {src && <img src={src} alt={`Ảnh cưới ${photoNo + 1}`} draggable={false} />}
              </figure>
            );
          })}
        </div>
      </div>
      <div className="xoay__dk rv">
        <button className="nut-tron" type="button" aria-label="Ảnh trước" onClick={() => step(-1)}>
          <svg width="20" height="20">
            <use href="#i-prev" />
          </svg>
        </button>
        <span className="xoay__dem" aria-live="polite">
          {pad(cur + 1)} / {pad(count)}
        </span>
        <button className="nut-tron" type="button" aria-label="Ảnh sau" onClick={() => step(1)}>
          <svg width="20" height="20">
            <use href="#i-next" />
          </svg>
        </button>
      </div>

      <dialog
        ref={lbRef}
        className="lightbox"
        aria-label="Xem ảnh"
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') shiftLightbox(-1);
          if (e.key === 'ArrowRight') shiftLightbox(1);
        }}
        onTouchStart={(e) => {
          touchX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const d = (e.changedTouches[0]?.clientX ?? touchX.current) - touchX.current;
          if (Math.abs(d) > 40) shiftLightbox(d < 0 ? 1 : -1);
          touchX.current = null;
        }}
      >
        <button className="lightbox__close" type="button" aria-label="Đóng" onClick={() => lbRef.current?.close()}>
          <svg width="24" height="24">
            <use href="#i-close" />
          </svg>
        </button>
        <button className="lightbox__nav lightbox__nav--prev" type="button" aria-label="Ảnh trước" onClick={() => shiftLightbox(-1)}>
          <svg width="26" height="26">
            <use href="#i-prev" />
          </svg>
        </button>
        {lbOpen && photoList[lbIdx] && <img className="lightbox__img" src={photoList[lbIdx]} alt="" />}
        <button className="lightbox__nav lightbox__nav--next" type="button" aria-label="Ảnh sau" onClick={() => shiftLightbox(1)}>
          <svg width="26" height="26">
            <use href="#i-next" />
          </svg>
        </button>
        <p className="lightbox__count">
          {lbIdx + 1} / {photoList.length}
        </p>
      </dialog>
    </section>
  );
}

function AddToCalendar({ data, party, partyEnd }: { data: VuonXanhData; party: Moment; partyEnd: Moment }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('click', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const pageUrl = window.location.href.split(/[?#]/)[0] ?? '';
  const title = `Đám cưới ${data.groom.short} & ${data.bride.short}`;
  const where = [data.venue, data.address].filter(Boolean).join(', ');
  const google =
    'https://calendar.google.com/calendar/render?action=TEMPLATE' +
    `&text=${enc(title)}&dates=${stamp(party)}/${stamp(partyEnd)}` +
    `&ctz=Asia/Ho_Chi_Minh&location=${enc(where)}&details=${enc(`Thiệp mời: ${pageUrl}`)}`;

  const downloadIcs = () => {
    const esc = (s: string) => s.replace(/([,;\\])/g, '\\$1');
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Vows//Thiep cuoi//VI',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      `UID:${stamp(party)}-${Math.random().toString(36).slice(2)}@vows`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
      `DTSTART;TZID=Asia/Ho_Chi_Minh:${stamp(party)}`,
      `DTEND;TZID=Asia/Ho_Chi_Minh:${stamp(partyEnd)}`,
      `SUMMARY:${esc(title)}`,
      `LOCATION:${esc(where)}`,
      `DESCRIPTION:${esc(`Thiệp mời: ${pageUrl}`)}`,
      'BEGIN:VALARM',
      'TRIGGER:-P1D',
      'ACTION:DISPLAY',
      `DESCRIPTION:${esc(title)}`,
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'thiep-cuoi.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="addcal" ref={wrapRef}>
      <button className="link" type="button" aria-expanded={open} aria-controls="addcal-menu" onClick={() => setOpen((o) => !o)}>
        <svg width="18" height="18">
          <use href="#i-cal" />
        </svg>
        Thêm vào lịch
      </button>
      {open && (
        <div className="addcal__menu" id="addcal-menu">
          <a href={google} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
            Google Calendar
          </a>
          <button
            type="button"
            onClick={() => {
              downloadIcs();
              setOpen(false);
            }}
          >
            Apple / Outlook (.ics)
          </button>
        </div>
      )}
    </div>
  );
}

type ShownWish = VuonXanhWish & { fresh?: boolean };

function Wishes({ seed }: { seed: VuonXanhWish[] }) {
  const STORE_KEY = 'vows-wishes';
  const [list, setList] = useState<ShownWish[]>(() => [...loadStored<VuonXanhWish>(STORE_KEY), ...seed]);
  const [showAll, setShowAll] = useState(false);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [note, setNote] = useState('');
  const [noteError, setNoteError] = useState(false);
  const lastIdea = useRef(-1);

  const suggest = () => {
    let i: number;
    do {
      i = Math.floor(Math.random() * WISH_IDEAS.length);
    } while (i === lastIdea.current && WISH_IDEAS.length > 1);
    lastIdea.current = i;
    setMessage(WISH_IDEAS[i] ?? '');
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const n = name.trim();
    const m = message.trim();
    if (!n || !m) {
      setNoteError(true);
      setNote('Bạn điền tên và lời chúc giúp nhé.');
      return;
    }
    const w: VuonXanhWish = { name: n, message: m, date: today() };
    setList((prev) => [{ ...w, fresh: true }, ...prev]);
    store(STORE_KEY, w);
    document.dispatchEvent(new CustomEvent('vows:wish', { detail: w }));
    setMessage('');
    setNoteError(false);
    setNote('Đã gửi lời chúc. Cảm ơn bạn!');
  };

  const LIMIT = 4;
  const shown = showAll ? list : list.slice(0, LIMIT);

  return (
    <section className="sec sec--wishes" id="luu-but" aria-labelledby="t-wishes">
      <div className="slot slot--corner slot--corner-l" data-label="Bó hoa góc trái" />
      <div className="wrap">
        <p className="eyebrow eyebrow--center rv">Sổ lưu bút</p>
        <h3 className="sec__title rv" id="t-wishes">
          Gửi lời <em>chúc phúc</em>
        </h3>
        <form className="wish-form rv" onSubmit={submit} noValidate>
          <label className="field">
            <span className="field__label">Tên của bạn</span>
            <input value={name} onChange={(e) => setName(e.target.value)} type="text" autoComplete="name" maxLength={60} aria-invalid={noteError && !name.trim()} />
          </label>
          <label className="field">
            <span className="field__label">Lời chúc</span>
            <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={4} maxLength={500} aria-invalid={noteError && !message.trim()} />
          </label>
          <div className="wish-form__row">
            <button className="link" type="button" onClick={suggest}>
              <svg width="18" height="18">
                <use href="#i-wand" />
              </svg>
              Gợi ý lời chúc
            </button>
            <button className="btn btn--sm" type="submit">
              Gửi lời chúc{' '}
              <svg width="16" height="16">
                <use href="#i-send" />
              </svg>
            </button>
          </div>
          <p className={`form-note${noteError ? ' is-error' : ''}`} role="status" aria-live="polite">
            {note}
          </p>
        </form>

        <ul className="wishes rv">
          {shown.map((w, i) => (
            <li key={`${w.date}-${i}`} className={`wish${w.fresh ? ' is-new' : ''}`}>
              <p className="wish__head">
                <strong>{w.name}</strong>
                <time>{w.date}</time>
              </p>
              <p className="wish__msg">{w.message}</p>
            </li>
          ))}
        </ul>
        {!showAll && list.length > LIMIT && (
          <p className="wishes-more">
            <button className="link" type="button" onClick={() => setShowAll(true)}>
              Xem thêm {list.length - LIMIT} lời chúc
            </button>
          </p>
        )}
      </div>
    </section>
  );
}

function RsvpDialog({ dialogRef }: { dialogRef: RefObject<HTMLDialogElement> }) {
  useDialogClose(dialogRef);
  const [name, setName] = useState('');
  const [attend, setAttend] = useState<'yes' | 'no'>('yes');
  const [guests, setGuests] = useState('2');
  const [text, setText] = useState('');
  const [status, setStatus] = useState<{ msg: string; error: boolean } | null>(null);
  const [done, setDone] = useState(false);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim()) {
      setStatus({ msg: 'Bạn cho gia đình biết tên nhé.', error: true });
      return;
    }
    const payload = {
      name: name.trim(),
      attending: attend === 'yes',
      guests: attend === 'yes' ? Number(guests) : 0,
      note: text.trim(),
      at: new Date().toISOString(),
    };
    store('vows-rsvp', payload);
    document.dispatchEvent(new CustomEvent('vows:rsvp', { detail: payload }));
    setStatus({
      msg: payload.attending ? 'Cảm ơn bạn! Hẹn gặp bạn trong ngày vui.' : 'Cảm ơn bạn đã báo. Gia đình vẫn rất vui khi nhận được lời nhắn.',
      error: false,
    });
    setDone(true);
  };

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      aria-labelledby="rsvp-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) dialogRef.current?.close();
      }}
    >
      <form className="modal__body" onSubmit={submit} noValidate>
        <button className="modal__close" type="button" aria-label="Đóng" onClick={() => dialogRef.current?.close()}>
          <svg width="22" height="22">
            <use href="#i-close" />
          </svg>
        </button>
        <p className="eyebrow eyebrow--center">Xác nhận tham dự</p>
        <h3 className="sec__title" id="rsvp-title">
          Bạn sẽ <em>đến chứ?</em>
        </h3>
        <label className="field">
          <span className="field__label">Họ và tên</span>
          <input value={name} onChange={(e) => setName(e.target.value)} type="text" autoComplete="name" maxLength={60} aria-invalid={!!status?.error && !name.trim()} />
        </label>
        <div className="pills" role="group" aria-label="Bạn có tham dự không">
          <button className="pill" type="button" aria-pressed={attend === 'yes'} onClick={() => setAttend('yes')}>
            Sẽ đến
          </button>
          <button className="pill" type="button" aria-pressed={attend === 'no'} onClick={() => setAttend('no')}>
            Tiếc quá
          </button>
        </div>
        {attend === 'yes' && (
          <label className="field">
            <span className="field__label">Số người đi cùng (kể cả bạn)</span>
            <select value={guests} onChange={(e) => setGuests(e.target.value)}>
              {['1', '2', '3', '4', '5'].map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="field">
          <span className="field__label">Lời nhắn (không bắt buộc)</span>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} maxLength={300} />
        </label>
        <button className="btn btn--block" type="submit" disabled={done}>
          Gửi xác nhận{' '}
          <svg width="18" height="18">
            <use href="#i-send" />
          </svg>
        </button>
        <p className={`form-note${status?.error ? ' is-error' : ''}`} role="status" aria-live="polite">
          {status?.msg ?? ''}
        </p>
      </form>
    </dialog>
  );
}

// Hộp quà dạng bảng trượt từ dưới lên, chọn chú rể hoặc cô dâu bằng nút hoặc vuốt ngang
function GiftSheet({ dialogRef, data }: { dialogRef: RefObject<HTMLDialogElement>; data: VuonXanhData }) {
  const [cur, setCur] = useState(0);
  const [note, setNote] = useState('');
  const gifts = data.gifts.slice(0, 2);
  const memo = `Mung cuoi ${boDau(data.groom.short)} ${boDau(data.bride.short)}`;
  const touchX = useRef<{ x: number; y: number } | null>(null);

  const closeSheet = () => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (prefersReduce()) {
      dlg.close();
      return;
    }
    if (dlg.classList.contains('is-closing')) return;
    dlg.classList.add('is-closing');
    window.setTimeout(() => {
      dlg.classList.remove('is-closing');
      dlg.close();
    }, 300);
  };

  const resetOnClose = () => {
    setCur(0);
    setNote('');
    dialogRef.current?.classList.remove('is-closing');
  };
  useDialogClose(dialogRef, resetOnClose);

  // Nhấn Esc: đóng có hoạt ảnh
  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    const onCancel = (e: Event) => {
      e.preventDefault();
      closeSheet();
    };
    dlg.addEventListener('cancel', onCancel);
    return () => dlg.removeEventListener('cancel', onCancel);
  }, [dialogRef, data]);

  const copy = (text: string, label: string, btn: HTMLButtonElement) => {
    const done = () => {
      setNote(`Đã sao chép ${label}`);
      btn.classList.add('is-done');
      window.setTimeout(() => btn.classList.remove('is-done'), 1400);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, () => setNote(text));
    } else {
      setNote(text);
    }
  };

  const saveQr = (src: string | undefined, alt: string) => {
    if (!src) {
      setNote('Mẫu này chưa gắn ảnh mã QR.');
      return;
    }
    const a = document.createElement('a');
    a.href = src;
    a.download = `${alt.replace(/\s+/g, '-').toLowerCase()}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <dialog
      ref={dialogRef}
      className="sheet"
      aria-labelledby="gift-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeSheet();
      }}
    >
      <div className="sheet__body">
        <span className="sheet__handle" aria-hidden="true" />
        <div className="sheet__head">
          <h3 className="sheet__title" id="gift-title">
            Hộp quà <em>mừng</em>
          </h3>
          <button className="modal__close" type="button" aria-label="Đóng" onClick={closeSheet}>
            <svg width="22" height="22">
              <use href="#i-close" />
            </svg>
          </button>
        </div>
        <div
          className="tabs"
          role="tablist"
          aria-label="Chọn người nhận quà"
          data-i={cur}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') setCur((c) => Math.min(gifts.length - 1, c + 1));
            if (e.key === 'ArrowLeft') setCur((c) => Math.max(0, c - 1));
          }}
        >
          <span className="tabs__pill" aria-hidden="true" />
          {gifts.map((g, i) => (
            <button key={g.role} type="button" role="tab" id={`tab-${i}`} aria-controls={`tk-${i}`} aria-selected={cur === i} tabIndex={cur === i ? 0 : -1} onClick={() => setCur(i)}>
              {g.role}
            </button>
          ))}
        </div>
        <div
          className="sheet__viewport"
          onPointerDown={(e) => {
            touchX.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerUp={(e) => {
            if (!touchX.current) return;
            const dx = e.clientX - touchX.current.x;
            const dy = e.clientY - touchX.current.y;
            touchX.current = null;
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) setCur((c) => Math.max(0, Math.min(gifts.length - 1, c + (dx < 0 ? 1 : -1))));
          }}
        >
          <div className="sheet__track" style={{ transform: `translateX(${-cur * 100}%)` }}>
            {gifts.map((g, i) => (
              <article
                key={g.role}
                className="account"
                role="tabpanel"
                id={`tk-${i}`}
                aria-labelledby={`tab-${i}`}
                aria-hidden={cur !== i}
                {...(cur !== i ? { inert: '' } : {})}
              >
                <div className="slot slot--qr" data-label="Mã QR · vuông">
                  {g.qrSrc && <img src={g.qrSrc} alt={`Mã QR ${g.role}`} />}
                </div>
                <p className="qr-hint">Quét bằng ứng dụng ngân hàng</p>
                <dl className="acc-rows">
                  <div>
                    <dt>Ngân hàng</dt>
                    <dd>{g.bank}</dd>
                  </div>
                  <div>
                    <dt>Số tài khoản</dt>
                    <dd className="acc-no">{g.account}</dd>
                    <button className="copy" type="button" aria-label={`Sao chép số tài khoản ${g.role}`} onClick={(e) => copy(g.account.replace(/\s+/g, ''), 'số tài khoản', e.currentTarget)}>
                      <svg width="18" height="18">
                        <use href="#i-copy" />
                      </svg>
                    </button>
                  </div>
                  <div>
                    <dt>Chủ tài khoản</dt>
                    <dd>{g.holder}</dd>
                  </div>
                  <div>
                    <dt>Nội dung</dt>
                    <dd>{memo}</dd>
                    <button className="copy" type="button" aria-label="Sao chép nội dung chuyển khoản" onClick={(e) => copy(memo, 'nội dung chuyển khoản', e.currentTarget)}>
                      <svg width="18" height="18">
                        <use href="#i-copy" />
                      </svg>
                    </button>
                  </div>
                </dl>
                <p className="center">
                  <button className="link" type="button" onClick={() => saveQr(g.qrSrc, `Ma QR ${g.role}`)}>
                    <svg width="18" height="18">
                      <use href="#i-down" />
                    </svg>
                    Lưu mã QR
                  </button>
                </p>
              </article>
            ))}
          </div>
        </div>
        <p className={`form-note${note.startsWith('Mẫu này') ? ' is-error' : ''}`} role="status" aria-live="polite">
          {note}
        </p>
      </div>
    </dialog>
  );
}

/* ---------- Trang chính ---------- */

export default function VuonXanhInvitation({
  data = vuonXanhData,
  embedded = false,
}: {
  data?: VuonXanhData;
  /** true khi nhúng trong khung xem trước: không có màn mở thiệp, không có nút nhạc */
  embedded?: boolean;
}) {
  // Đọc tham số URL một lần lúc mở trang
  const [params] = useState(() => new URLSearchParams(typeof window === 'undefined' ? '' : window.location.search));
  const themeParam = params.get('theme');
  const theme: 'reu' | 'vows' = themeParam === 'vows' || themeParam === 'reu' ? themeParam : data.theme;
  const clean = params.get('khung') === 'an';
  const guest = params.get('khach');
  const introOff = embedded || params.get('intro') === 'off';

  const rootRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const rsvpRef = useRef<HTMLDialogElement>(null);
  const giftRef = useRef<HTMLDialogElement>(null);

  const [coverShown, setCoverShown] = useState(!introOff);
  const [coverOpen, setCoverOpen] = useState(false);
  const [revealOn, setRevealOn] = useState(introOff);
  const [playing, setPlaying] = useState(false);
  const [musicOk, setMusicOk] = useState(true);

  const ceremony = useMemo(() => parseIso(data.ceremonyIso), [data.ceremonyIso]);
  const party = useMemo(() => parseIso(data.partyIso), [data.partyIso]);
  const partyEnd = useMemo(() => parseIso(data.partyEndIso), [data.partyEndIso]);

  // Khóa cuộn trang khi màn mở thiệp còn hiện
  useEffect(() => {
    if (!coverShown || coverOpen) return;
    document.body.classList.add('vx-locked');
    return () => document.body.classList.remove('vx-locked');
  }, [coverShown, coverOpen]);

  // Hiện dần các khối khi cuộn tới
  useEffect(() => {
    const root = rootRef.current;
    if (!revealOn || !root) return;
    const els = Array.from(root.querySelectorAll<HTMLElement>('.rv'));
    if (prefersReduce() || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('is-in');
            io.unobserve(en.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [revealOn]);

  const openCover = () => {
    setCoverOpen(true);
    setRevealOn(true);
    audioRef.current?.play().then(
      () => setPlaying(true),
      () => setPlaying(false),
    );
    window.setTimeout(() => setCoverShown(false), 900);
  };

  const toggleMusic = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => setPlaying(false));
    else a.pause();
  };

  return (
    <div ref={rootRef} className={`vx-page js${clean ? ' is-clean' : ''}`} data-theme={theme}>
      <Sprite />
      {coverShown && <Cover data={data} guest={guest} onOpen={openCover} />}

      <main id="thiep">
        {/* 1 · HERO */}
        <header className="hero">
          <div className="hero__head wrap">
            <div className="slot slot--ornament" data-label="Họa tiết nhỏ · 200×48" />
            <p className="eyebrow eyebrow--center rv">Trân trọng kính mời</p>
            <h2 className="hero__names rv">
              <span className="ln">{data.groom.short}</span>
              <em className="ln amp">&amp;</em>
              <span className="ln">{data.bride.short}</span>
            </h2>
            <p className="hero__date rv">
              {ceremony.weekday} · {pad(ceremony.d)}.{pad(ceremony.m)}.{ceremony.y} · {data.city}
            </p>
          </div>
          <div className="slot slot--hero-art" data-label="Tranh minh họa lớn · 1200×1300 PNG/JPG" />
        </header>

        {/* 2 · THÔNG TIN LỄ CƯỚI */}
        <section className="sec sec--ceremony" id="le-cuoi" aria-labelledby="t-le-cuoi">
          <div className="slot slot--corner slot--corner-r" data-label="Bó hoa góc phải" />
          <div className="slot slot--corner slot--corner-l" data-label="Bó hoa góc trái" />
          <div className="wrap">
            <p className="eyebrow eyebrow--center rv" id="t-le-cuoi">
              Thông tin lễ cưới
            </p>
            <div className="families rv">
              <div className="family">
                <p className="family__side">Nhà trai</p>
                <p className="family__label">Ông bà</p>
                <p className="family__name">{data.groom.parents[0]}</p>
                <p className="family__name">{data.groom.parents[1]}</p>
                <p className="family__addr">{data.groom.address}</p>
              </div>
              <div className="family">
                <p className="family__side">Nhà gái</p>
                <p className="family__label">Ông bà</p>
                <p className="family__name">{data.bride.parents[0]}</p>
                <p className="family__name">{data.bride.parents[1]}</p>
                <p className="family__addr">{data.bride.address}</p>
              </div>
            </div>
            <p className="lead rv">
              Trân trọng báo tin
              <br />
              lễ thành hôn của con chúng tôi
            </p>
            <div className="couple rv">
              <p className="couple__name">{data.groom.full}</p>
              <p className="couple__role">Trưởng nam</p>
              <p className="couple__amp" aria-hidden="true">
                &amp;
              </p>
              <p className="couple__name">{data.bride.full}</p>
              <p className="couple__role">Út nữ</p>
            </div>
            <div className="when rv">
              <p className="when__intro">
                Lễ thành hôn được cử hành tại <strong>tư gia nhà trai</strong>, vào lúc
              </p>
              <p className="when__time">
                {pad(ceremony.h)}:{pad(ceremony.mi)}
              </p>
              <DayRow t={ceremony} />
              <p className="when__year">{ceremony.y}</p>
              <p className="when__lunar">{lunarText(ceremony)}</p>
            </div>
          </div>
        </section>

        {/* 3 · ALBUM */}
        <Album photos={data.photos} />

        <div className="slot slot--divider" data-label="Dải minh họa ngăn cách · 900×240" />

        {/* 4 · TIỆC CƯỚI */}
        <section className="sec sec--party" id="tiec-cuoi" aria-labelledby="t-tiec">
          <div className="slot slot--corner slot--corner-r" data-label="Bó hoa góc phải" />
          <div className="wrap">
            <p className="eyebrow eyebrow--center rv">Thông tin tiệc cưới</p>
            <h3 className="sec__title rv" id="t-tiec">
              Tiệc cưới <em>diễn ra lúc</em>
            </h3>
            <div className="when rv">
              <p className="when__time">
                {pad(party.h)}:{pad(party.mi)}
              </p>
              <DayRow t={party} />
              <p className="when__year">{party.y}</p>
              <p className="when__lunar">{lunarText(party)}</p>
            </div>
            <dl className="split rv">
              <div>
                <dt>Đón khách</dt>
                <dd>{data.arriveTime}</dd>
              </div>
              <div>
                <dt>Khai tiệc</dt>
                <dd>
                  {pad(party.h)}:{pad(party.mi)}
                </dd>
              </div>
            </dl>

            <CalendarBox t={party} />

            <div className="actions rv">
              <AddToCalendar data={data} party={party} partyEnd={partyEnd} />
              <button className="btn" type="button" onClick={() => openDialog(rsvpRef.current)}>
                Xác nhận tham dự{' '}
                <svg width="18" height="18">
                  <use href="#i-send" />
                </svg>
              </button>
            </div>
          </div>
        </section>

        {/* 5 · ĐỊA ĐIỂM */}
        <section className="sec sec--venue" id="dia-diem" aria-labelledby="t-venue">
          <div className="wrap">
            <div className="slot slot--venue-art rv" data-label="Minh họa địa điểm · 480×320" />
            <p className="eyebrow eyebrow--center rv">Địa điểm</p>
            <h3 className="sec__title rv" id="t-venue">
              Tiệc cưới tổ chức <em>tại</em>
            </h3>
            <p className="venue__name rv">{data.venue}</p>
            <p className="venue__addr rv">
              <svg width="18" height="18">
                <use href="#i-pin" />
              </svg>
              <span>{data.address}</span>
            </p>
            <div className="map rv">
              <iframe
                title="Bản đồ địa điểm tiệc cưới"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src={`https://maps.google.com/maps?q=${enc(data.mapQuery)}&z=15&output=embed`}
              />
            </div>
            <p className="rv center">
              <a className="link" href={`https://www.google.com/maps/dir/?api=1&destination=${enc(data.mapQuery)}`} target="_blank" rel="noopener noreferrer">
                <svg width="18" height="18">
                  <use href="#i-nav" />
                </svg>
                Chỉ đường
              </a>
            </p>
          </div>
        </section>

        {/* 6 · DRESS CODE */}
        <section className="sec sec--dress" id="trang-phuc" aria-labelledby="t-dress">
          <div className="wrap">
            <p className="eyebrow eyebrow--center rv">Dress code</p>
            <h3 className="sec__title rv" id="t-dress">
              Trang phục <em>gợi ý</em>
            </h3>
            <p className="sec__sub rv">Nếu tiện, mời bạn chọn một trong những tông màu dưới đây.</p>
            <ul className="swatches rv">
              {DRESS.map((d) => (
                <li key={d.label}>
                  <span className="swatch" style={{ ['--c' as string]: d.color } as CSSProperties} />
                  {d.label}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 7 · LỊCH TRÌNH */}
        <section className="sec sec--schedule" id="lich-trinh" aria-labelledby="t-schedule">
          <div className="wrap">
            <p className="eyebrow eyebrow--center rv">Lịch trình</p>
            <h3 className="sec__title rv" id="t-schedule">
              Một buổi tối <em>bên nhau</em>
            </h3>
            <ol className="timeline rv">
              {SCHEDULE.map((s) => (
                <li key={s.time}>
                  <time>{s.time}</time>
                  <span className="timeline__dot">
                    <svg width="22" height="22">
                      <use href={`#${s.icon}`} />
                    </svg>
                  </span>
                  <span>{s.label}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 8 · SỔ LƯU BÚT */}
        <Wishes seed={data.wishes} />

        {/* 9 · HỘP QUÀ MỪNG */}
        <section className="sec sec--gift" id="qua-mung" aria-labelledby="t-gift">
          <div className="wrap">
            <p className="eyebrow eyebrow--center rv">Hộp quà mừng</p>
            <h3 className="sec__title rv" id="t-gift">
              Gửi chút <em>yêu thương</em>
            </h3>
            <button className="gift rv" type="button" aria-haspopup="dialog" onClick={() => openDialog(giftRef.current)}>
              <span className="slot slot--gift" data-label="Minh họa hộp quà · 420×420">
                <svg className="gift__icon" width="44" height="44">
                  <use href="#i-gift" />
                </svg>
              </span>
              <span className="gift__hint">Nhấn để mở</span>
            </button>
          </div>
        </section>

        {/* 10 · LỜI CẢM ƠN */}
        <footer className="outro">
          <div className="wrap">
            <p className="outro__quote rv">Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi.</p>
            <p className="outro__sign rv">
              {data.groom.short} <em>&amp;</em> {data.bride.short}
            </p>
          </div>
          <div className="slot slot--footer-art" data-label="Minh họa cuối trang · 1000×700" />
        </footer>
      </main>

      <RsvpDialog dialogRef={rsvpRef} />
      <GiftSheet dialogRef={giftRef} data={data} />

      {!embedded && data.musicSrc && musicOk && (
        <>
          <audio
            ref={audioRef}
            src={data.musicSrc}
            loop
            preload="none"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onError={() => setMusicOk(false)}
          />
          <button className="music" type="button" aria-pressed={playing} aria-label={playing ? 'Tắt nhạc nền' : 'Bật nhạc nền'} onClick={toggleMusic}>
            <svg width="22" height="22">
              <use href="#i-music" />
            </svg>
          </button>
        </>
      )}
    </div>
  );
}

// Lịch tháng: ngày cưới được đánh dấu bằng hình trái tim
function CalendarBox({ t }: { t: Moment }) {
  const offset = (new Date(t.y, t.m - 1, 1).getDay() + 6) % 7;
  const days = new Date(t.y, t.m, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: days }, (_, i) => i + 1),
  ];
  return (
    <div className="calendar rv" id="calendar" aria-label={`Lịch tháng ${t.m} năm ${t.y}, ngày cưới ${pad(t.d)}.${pad(t.m)}.${t.y}`}>
      <p className="calendar__title">
        <svg width="34" height="22" aria-hidden="true">
          <use href="#i-rings" />
        </svg>
        Tháng {t.m}
        <span>{t.y}</span>
      </p>
      <div className="calendar__grid" aria-hidden="true">
        {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((h) => (
          <span key={h} className="cal-h">
            {h}
          </span>
        ))}
        {cells.map((d, i) =>
          d === null ? (
            <span key={`e${i}`} className="cal-d" />
          ) : d === t.d ? (
            <span key={d} className="cal-d is-target">
              <svg viewBox="0 0 24 24">
                <path d="M12 21.2s-8.6-5.1-8.6-11.6A4.9 4.9 0 0 1 12 6.7a4.9 4.9 0 0 1 8.6 2.9c0 6.5-8.6 11.6-8.6 11.6Z" />
              </svg>
              <b>{d}</b>
            </span>
          ) : (
            <span key={d} className="cal-d">
              {d}
            </span>
          ),
        )}
      </div>
    </div>
  );
}
