import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import QRCode from 'qrcode';
import { fromSolar } from '../../shared/amlich';
import { boDau, vietQR } from '../../shared/vietqr';
import '@fontsource/pinyon-script/400.css';
import '@fontsource/eb-garamond/400.css';
import '@fontsource/eb-garamond/400-italic.css';
import '@fontsource/eb-garamond/500.css';
import '@fontsource/eb-garamond/600.css';
import './style.css';

/* =====================================================================
 * MẪU: Song Hỷ · bản giấy
 * - Dữ liệu thiệp nằm trong `songHyData` (bản demo). Trang khách truyền dữ liệu thật qua prop `data`.
 * - Ảnh nằm trong /public/images/themes/song-hy-ban-giay/, nhạc trong /public/audio/.
 * - Tham số URL: ?khach=Tên  ?mo=1 (bỏ qua phong bì)
 * ===================================================================== */

export interface SongHyEvent {
  ten: string;
  ngay: string; // yyyy-mm-dd
  gio: string; // hh:mm
  noi: string;
  diaChi: string;
  timBanDo?: string;
  gioKhaiTiec?: string;
  demNguoc?: boolean;
}

export interface SongHyData {
  chuRe: { ten: string; hoTen: string; vaiVe: string };
  coDau: { ten: string; hoTen: string; vaiVe: string };
  nhaTrai: { bo: string; me: string; diaChi: string };
  nhaGai: { bo: string; me: string; diaChi: string };
  anhBia: string;
  album: string[];
  nhac: string;
  loiBaoTin: string;
  loiMoi: string;
  khachMacDinh: string;
  suKien: SongHyEvent[];
  banDoTrucTiep: boolean;
  trangPhuc: { ghiChu: string; mau: { ma: string; ten: string }[] };
  lichTrinh: { gio: string; viec: string }[];
  xacNhan: { hanChot: string; soNguoiToiDa: number };
  loiChucMau: { ten: string; loi: string }[];
  goiYLoiChuc: string[];
  mungCuoi: { ben: string; nganHang: string; bin: string; stk: string; chuTk: string }[];
  noiDungChuyenKhoan: string;
  loiCamOn: string;
}

export const songHyData: SongHyData = {
  chuRe: { ten: 'Minh Khoa', hoTen: 'Nguyễn Minh Khoa', vaiVe: 'Trưởng nam' },
  coDau: { ten: 'Lan Chi', hoTen: 'Trần Lan Chi', vaiVe: 'Út nữ' },
  nhaTrai: { bo: 'Ông Nguyễn Văn Hùng', me: 'Bà Lê Thị Mai', diaChi: 'Hà Nội' },
  nhaGai: { bo: 'Ông Trần Quốc Bảo', me: 'Bà Phạm Thu Hằng', diaChi: 'Hà Nội' },
  anhBia: 'anh-bia.jpg',
  album: ['anh-01.jpg', 'anh-02.jpg', 'anh-03.jpg', 'anh-04.jpg', 'anh-05.jpg', 'anh-06.jpg', 'anh-07.jpg', 'anh-08.jpg'],
  nhac: '/audio/song-hy-ban-giay.mp3',
  loiBaoTin: 'Trân trọng báo tin lễ thành hôn của con chúng tôi',
  loiMoi: 'tới dự bữa tiệc chung vui cùng gia đình chúng tôi',
  khachMacDinh: 'Quý khách',
  suKien: [
    { ten: 'Lễ thành hôn', ngay: '2026-12-20', gio: '10:30', noi: 'Tư gia nhà trai', diaChi: '[Địa chỉ tư gia], Hà Nội', timBanDo: 'Hà Nội' },
    {
      ten: 'Tiệc cưới',
      ngay: '2026-12-20',
      gio: '17:30',
      gioKhaiTiec: '18:30',
      noi: 'Sảnh tiệc Ngọc Lan',
      diaChi: '[Địa chỉ nhà hàng], Hà Nội',
      timBanDo: 'Hà Nội',
      demNguoc: true,
    },
  ],
  banDoTrucTiep: false,
  trangPhuc: {
    ghiChu: 'Rất vui nếu bạn chọn trang phục theo những gam màu ấm dưới đây',
    mau: [
      { ma: '#3b2a25', ten: 'Nâu trầm' },
      { ma: '#7a1f2b', ten: 'Đỏ rượu' },
      { ma: '#a68a6d', ten: 'Be cà phê' },
      { ma: '#efe3cf', ten: 'Kem sữa' },
    ],
  },
  lichTrinh: [
    { gio: '08:00', viec: 'Lễ vu quy tại nhà gái' },
    { gio: '09:30', viec: 'Đón dâu' },
    { gio: '10:30', viec: 'Lễ thành hôn tại nhà trai' },
    { gio: '17:30', viec: 'Đón khách' },
    { gio: '18:00', viec: 'Nghi thức trên sân khấu' },
    { gio: '18:30', viec: 'Khai tiệc' },
    { gio: '19:15', viec: 'Cắt bánh & cảm ơn từng bàn' },
    { gio: '21:00', viec: 'Kết thúc tiệc' },
  ],
  xacNhan: { hanChot: '2026-12-10', soNguoiToiDa: 6 },
  loiChucMau: [
    { ten: 'Gia đình thông gia', loi: 'Mừng hai con nên duyên vợ chồng. Chúc trăm năm hạnh phúc, thuận hoà sớm hôm.' },
    { ten: 'Thầy cô trường cũ', loi: 'Nhà mới, chuyện mới, mong toàn chuyện lành.' },
    { ten: 'Hội bạn đại học', loi: 'Chúc hai đứa luôn nhìn nhau như ngày hôm nay.' },
    { ten: 'Đồng nghiệp', loi: 'Chúc mừng hai bạn, xứng đôi vừa lứa, sớm có tin vui nhé!' },
  ],
  goiYLoiChuc: [
    'Chúc hai bạn trăm năm hạnh phúc, đầu bạc răng long.',
    'Chúc mừng hạnh phúc! Mong hai bạn luôn là chỗ dựa vững vàng của nhau.',
    'Chúc cô dâu chú rể bách niên giai lão, sớm sinh quý tử.',
    'Từ hôm nay có người cùng đi qua mọi mùa. Chúc hai bạn thật nhiều yêu thương!',
    'Chúc tổ ấm nhỏ luôn đầy tiếng cười và thật nhiều bình yên.',
    'Mừng ngày chung đôi! Chúc hai bạn giữ mãi sự dịu dàng dành cho nhau.',
  ],
  mungCuoi: [
    { ben: 'Chú rể', nganHang: 'Vietcombank', bin: '970436', stk: '0000000000', chuTk: 'NGUYEN MINH KHOA' },
    { ben: 'Cô dâu', nganHang: 'Techcombank', bin: '970407', stk: '0000000000', chuTk: 'TRAN LAN CHI' },
  ],
  noiDungChuyenKhoan: 'Mung cuoi Minh Khoa Lan Chi',
  loiCamOn: 'Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi.',
};

const THU = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
const IMG = '/images/themes/song-hy-ban-giay';
const HY = 'M4 3.5h40v6.5h-40zM56 3.5h40v6.5h-40zM20.75 -2h6.5v22h-6.5zM72.75 -2h6.5v22h-6.5zM9 15.5h30v6h-30zM61 15.5h30v6h-30zM7 25h34v17.5h-34zM13 31v5.5h22v-5.5zM59 25h34v17.5h-34zM65 31v5.5h22v-5.5zM7 63h34v29h-34zM13 69v17h22v-17zM59 63h34v29h-34zM65 69v17h22v-17zM12 45h5.5l2.5 6h-5.5zM36 45h-5.5l-2.5 6h5.5zM88 45h-5.5l-2.5 6h5.5zM64 45h5.5l2.5 6h-5.5zM0 53h100v6.5h-100z';
const VONG = 'M44 9C35 3 15 4 8 15C1 27 12 42 30 42C47 42 56 30 52 17C49 9 40 5 29 6';
const TICK = 'M3 15c2.6 1.6 4.4 3.6 6 6.2C12.8 13.6 17.6 7.4 26 2.5';

// Bộ icon nét dùng chung trong thiệp
const SPRITE = `
<symbol id="shg-i-hy" viewBox="0 -3 100 96"><path d="${HY}"/></symbol>
<symbol id="shg-i-lich" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="1.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/></symbol>
<symbol id="shg-i-chep" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="8.5" y="8.5" width="11.5" height="11.5" rx="1.5"/><path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5"/></symbol>
<symbol id="shg-i-tai" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/></symbol>
<symbol id="shg-i-dong" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></symbol>
<symbol id="shg-i-trai" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></symbol>
<symbol id="shg-i-phai" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></symbol>
<symbol id="shg-i-but" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l4.2-1 10.6-10.6a2.1 2.1 0 0 0-3-3L5.2 16 4 20zM14.5 6.5l3 3"/></symbol>
<symbol id="shg-i-nhac" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18.5V5.5l10-2v12.5"/><circle cx="6.5" cy="18.5" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></symbol>
<symbol id="shg-i-ngoai" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></symbol>
<symbol id="shg-i-dan-duong" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 3.5 3.5 10.6l7 2.3 2.3 7z"/></symbol>
`;

const pad = (n: number) => String(n).padStart(2, '0');
const enc = encodeURIComponent;
const prefersReduce = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

interface Moment {
  y: number;
  m: number;
  d: number;
  h: number;
  mi: number;
  thu: number;
}

// yyyy-mm-dd (và giờ hh:mm) thành các phần; thứ tính theo lịch
function ngay(str: string, gio = '00:00'): Moment {
  const [y = 0, m = 1, d = 1] = str.split('-').map(Number);
  const [h = 0, mi = 0] = gio.split(':').map(Number);
  return { y, m, d, h, mi, thu: new Date(y, m - 1, d).getDay() };
}

const moc = (sk: SongHyEvent) => new Date(`${sk.ngay}T${sk.gio || '00:00'}:00+07:00`);
const ngayNgan = (n: Moment) => `${pad(n.d)}.${pad(n.m)}.${n.y}`;
const amLichChu = (n: Moment) => {
  const a = fromSolar(n.d, n.m, n.y);
  return `ngày ${a.day} tháng ${a.month}${a.leap ? ' nhuận' : ''} năm ${a.yearName}`;
};
const gioUTC = (t: Date) => t.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

function loadKho<T>(key: string): T[] {
  try {
    return JSON.parse(localStorage.getItem(key) ?? '[]') as T[];
  } catch {
    return [];
  }
}
function ghiKho(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* bỏ qua */
  }
}

function tuongDoi(t: number): string {
  const s = Math.max(0, (Date.now() - t) / 1000);
  if (s < 60) return 'vừa xong';
  if (s < 3600) return `${Math.floor(s / 60)} phút trước`;
  if (s < 86400) return `${Math.floor(s / 3600)} giờ trước`;
  const d = new Date(t);
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
}

/* ---------- Giấy: mép xơ và khung cửa sổ Á Đông in nhũ ---------- */
function ngauNhien(hat: number) {
  let s = (hat * 9973 + 7) % 233280;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function mepGiay(W: number, H: number, hat: number): string {
  const r = ngauNhien(hat);
  const pts: [number, number][] = [];
  const buoc = 5;
  const A = 1.9;
  const ph = r() * 6;
  const song = (t: number) => (Math.sin(t * 0.045 + ph) * 0.5 + 0.5) * 0.9;
  let x: number;
  let y: number;
  for (x = 0; x <= W; x += buoc) pts.push([x, r() * A + song(x)]);
  for (y = buoc; y <= H; y += buoc) pts.push([W - r() * A - song(y + 31), y]);
  for (x = W - buoc; x >= 0; x -= buoc) pts.push([x, H - r() * A - song(x + 77)]);
  for (y = H - buoc; y > 0; y -= buoc) pts.push([r() * A + song(y + 13), y]);
  return 'M' + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('L') + 'Z';
}

function khungCuaSo(W: number, H: number, i: number, kieu: 'tron' | 'vai'): string {
  const s = Math.min(W * 0.15, 74);
  const f = Math.min(W * 0.035, 13);
  const r0 = Math.min(W * 0.15, 74);
  const a = W * 0.19;
  const rt0 = s - f;
  const r = Math.max(r0 - i, 1);
  const rt = Math.max(rt0 - i, 1);
  const ff = Math.max(f + i, 1);
  const x0 = i;
  const y0 = i;
  const x1 = W - i;
  const y1 = H - i;
  const tA = x0 + a;
  const tB = x1 - a;
  const ySh = y0 + s;
  const n = (v: number) => Math.round(v * 10) / 10;
  let d =
    `M${n(x0)},${n(ySh + r)}A${n(r)},${n(r)} 0 0 1 ${n(x0 + r)},${n(ySh)}` +
    `H${n(tA - ff)}A${n(ff)},${n(ff)} 0 0 0 ${n(tA)},${n(ySh - ff)}` +
    `V${n(y0 + rt)}A${n(rt)},${n(rt)} 0 0 1 ${n(tA + rt)},${n(y0)}` +
    `H${n(tB - rt)}A${n(rt)},${n(rt)} 0 0 1 ${n(tB)},${n(y0 + rt)}` +
    `V${n(ySh - ff)}A${n(ff)},${n(ff)} 0 0 0 ${n(tB + ff)},${n(ySh)}` +
    `H${n(x1 - r)}A${n(r)},${n(r)} 0 0 1 ${n(x1)},${n(ySh + r)}`;
  if (kieu === 'vai') {
    const yB = y1 - s;
    d +=
      `V${n(yB - r)}A${n(r)},${n(r)} 0 0 1 ${n(x1 - r)},${n(yB)}` +
      `H${n(tB + ff)}A${n(ff)},${n(ff)} 0 0 0 ${n(tB)},${n(yB + ff)}` +
      `V${n(y1 - rt)}A${n(rt)},${n(rt)} 0 0 1 ${n(tB - rt)},${n(y1)}` +
      `H${n(tA + rt)}A${n(rt)},${n(rt)} 0 0 1 ${n(tA)},${n(y1 - rt)}` +
      `V${n(yB + ff)}A${n(ff)},${n(ff)} 0 0 0 ${n(tA - ff)},${n(yB)}` +
      `H${n(x0 + r)}A${n(r)},${n(r)} 0 0 1 ${n(x0)},${n(yB - r)}Z`;
  } else {
    const rb = Math.max(4, 10 - i * 0.2);
    d += `V${n(y1 - rb)}A${rb},${rb} 0 0 1 ${n(x1 - rb)},${n(y1)}H${n(x0 + rb)}A${rb},${rb} 0 0 1 ${n(x0)},${n(y1 - rb)}Z`;
  }
  return d;
}

// Lớp giấy phía sau mỗi thẻ: đo lại khi màn hình đổi kích thước
function GiayNen({ kieu, khung, hat }: { kieu: 'tron' | 'vai'; khung: boolean; hat: number }) {
  const ref = useRef<SVGSVGElement>(null);
  const [geo, setGeo] = useState<{ W: number; H: number; mep: string; khung1: string; khung2: string } | null>(null);
  useEffect(() => {
    const el = ref.current?.parentElement;
    if (!el) return;
    const tinh = () => {
      const W = el.offsetWidth;
      const H = el.offsetHeight;
      if (!W) return;
      setGeo({
        W,
        H,
        mep: mepGiay(W, H, hat + 3),
        khung1: khung ? khungCuaSo(W, H, 14, kieu) : '',
        khung2: khung ? khungCuaSo(W, H, 19, kieu) : '',
      });
    };
    tinh();
    if (!window.ResizeObserver) return;
    const ro = new ResizeObserver(tinh);
    ro.observe(el);
    return () => ro.disconnect();
  }, [kieu, khung, hat]);

  return (
    <svg ref={ref} className="giay-nen" aria-hidden="true" viewBox={geo ? `0 0 ${geo.W} ${geo.H}` : undefined}>
      {geo && (
        <>
          <path d={geo.mep} fill="url(#shg-vanKem)" />
          {khung && <path d={geo.khung1} fill="none" stroke="#b08746" strokeWidth={1.1} strokeOpacity={0.85} />}
          {khung && <path d={geo.khung2} fill="none" stroke="#b08746" strokeWidth={0.6} strokeOpacity={0.6} />}
        </>
      )}
    </svg>
  );
}

function Giay({ children, khung = false, doi = false, className = '', hat = 1 }: { children: ReactNode; khung?: boolean; doi?: boolean; className?: string; hat?: number }) {
  return (
    <article className={`giay co-giay ${khung ? 'giay-khung' : ''} ${doi ? 'giay-doi' : ''} ${className}`}>
      <GiayNen kieu={doi ? 'vai' : 'tron'} khung={khung} hat={hat} />
      {children}
    </article>
  );
}

/* ---------- Bản đồ vẽ mực (minh họa) ---------- */
function banDoMuc(hat: number, ten: string): string {
  const r = ngauNhien(hat + 11);
  const W = 320;
  const H = 200;
  const muc = '#6b4a3d';
  let g = '';
  const rd = (a: number, b: number) => a + r() * (b - a);
  const sy = rd(140, 165);
  const song = (dy: number) => `M-10,${sy + dy} C70,${sy - 34 + dy} 170,${sy + 26 + dy} 330,${sy - 18 + dy}`;
  g += `<path d="${song(0)}" stroke="${muc}" stroke-width=".9" fill="none"/><path d="${song(18)}" stroke="${muc}" stroke-width=".9" fill="none"/>`;
  for (let k = 0; k < 9; k++) {
    const x = 20 + k * 34 + rd(-6, 6);
    const y = sy + 9 + Math.sin(k) * 5 - (x / 320) * 6;
    g += `<path d="M${x.toFixed(0)},${y.toFixed(0)} q3,-3 6,0 t6,0" stroke="${muc}" stroke-width=".6" fill="none" opacity=".7"/>`;
  }
  const pho: [number, number, number, number][] = [
    [-10, rd(46, 62), 330, rd(70, 90)],
    [rd(100, 130), -10, rd(140, 160), 210],
    [rd(220, 250), -10, rd(200, 230), 210],
    [-10, rd(108, 120), 330, rd(100, 112)],
  ];
  pho.forEach((p, i) => {
    const w = i === 0 ? 7 : 5;
    g += `<path d="M${p[0]},${p[1]}L${p[2]},${p[3]}" stroke="${muc}" stroke-width="${w + 1.6}" stroke-linecap="butt"/><path d="M${p[0]},${p[1]}L${p[2]},${p[3]}" stroke="#f4ecde" stroke-width="${w}"/>`;
  });
  const cx = rd(40, 80);
  const cy = rd(20, 36);
  for (let k = 0; k < 7; k++) g += `<circle cx="${(cx + rd(-22, 22)).toFixed(0)}" cy="${(cy + rd(-10, 12)).toFixed(0)}" r="${rd(3.5, 5.5).toFixed(1)}" fill="none" stroke="${muc}" stroke-width=".7"/>`;
  g += `<g transform="translate(290 28)" stroke="${muc}" fill="none" stroke-width=".7"><circle r="11"/><path d="M0,-15V15M-15,0H15"/><path d="M0,-11L3,0L0,11L-3,0Z" fill="${muc}" fill-opacity=".25"/></g><text x="286.5" y="9" font-size="8" fill="${muc}" font-family="EB Garamond,serif">B</text>`;
  g += `<g transform="translate(168 102)"><path d="M0,0C-7-9-11-14-11-20a11,11 0 0 1 22,0c0,6-4,11-11,20z" fill="#9a1d22"/><svg x="-6" y="-26" width="12" height="11.5" viewBox="0 -3 100 96" fill="#f4ecde"><path d="${HY}"/></svg><text x="16" y="-16" font-size="13" font-style="italic" fill="#8a1c1f" font-family="EB Garamond,serif">${ten.replace(/[<&>]/g, '')}</text></g>`;
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="${W}" height="${H}" fill="url(#shg-vanKem)"/><g fill="none">${g}</g></svg>`;
}

// Mẫu vải cắt răng cưa
function rangCua(n: number, sau: number): string {
  const p: string[] = [];
  let i: number;
  let t: number;
  for (i = 0; i <= n; i++) { t = (i / n) * 100; p.push(`${t.toFixed(2)}% ${i % 2 ? sau : 0}%`); }
  for (i = 1; i <= n; i++) { t = (i / n) * 100; p.push(`${100 - (i % 2 ? sau : 0)}% ${t.toFixed(2)}%`); }
  for (i = n - 1; i >= 0; i--) { t = (i / n) * 100; p.push(`${t.toFixed(2)}% ${100 - (i % 2 ? sau : 0)}%`); }
  for (i = n - 1; i >= 1; i--) { t = (i / n) * 100; p.push(`${i % 2 ? sau : 0}% ${t.toFixed(2)}%`); }
  return `polygon(${p.join(',')})`;
}

// Chữ Hỷ con dấu trên phiếu hồi âm
function ConDau({ ngayIn, ten }: { ngayIn: string; ten: string }) {
  const chu = `ĐÃ NHẬN HỒI ÂM · ${boDau(ten).toUpperCase()} · `;
  return (
    <svg className="con-dau" viewBox="0 0 140 140" aria-hidden="true">
      <defs>
        <path id="shg-cd-vong" d="M70,70 m-49,0 a49,49 0 1,1 98,0 a49,49 0 1,1 -98,0" />
        <filter id="shg-cd-muc">
          <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves={2} seed={3} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.25 1.6" result="m" />
          <feComposite in="SourceGraphic" in2="m" operator="in" />
        </filter>
      </defs>
      <g filter="url(#shg-cd-muc)" fill="currentColor" stroke="currentColor">
        <circle cx="70" cy="70" r="64" fill="none" strokeWidth={3} />
        <circle cx="70" cy="70" r="58" fill="none" strokeWidth={1} />
        <circle cx="70" cy="70" r="36" fill="none" strokeWidth={1} />
        <text fontFamily="EB Garamond,serif" fontSize={10.2} fontWeight={600} letterSpacing={1.2} stroke="none">
          <textPath href="#shg-cd-vong">{chu}</textPath>
        </text>
        <svg x="52" y="49" width="36" height="35" viewBox="0 -3 100 96" stroke="none">
          <path d={HY} />
        </svg>
        <text x="70" y="96" textAnchor="middle" fontFamily="EB Garamond,serif" fontSize={9.5} stroke="none">
          {ngayIn}
        </text>
      </g>
    </svg>
  );
}

/* =========================================================
   Các khối giao diện
   ========================================================= */

function Lich({ t }: { t: Moment }) {
  const dau = new Date(t.y, t.m - 1, 1);
  const soNgay = new Date(t.y, t.m, 0).getDate();
  const lech = (dau.getDay() + 6) % 7;
  const o: (number | null)[] = [...Array.from({ length: lech }, () => null), ...Array.from({ length: soNgay }, (_, i) => i + 1)];
  return (
    <div className="lich">
      <p className="lich-td">
        Tháng {t.m} · {t.y}
      </p>
      <div className="lich-luoi">
        {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((h) => (
          <span key={h} className="thu">
            {h}
          </span>
        ))}
        {o.map((d, i) => {
          if (d === null) return <span key={`e${i}`} />;
          const a = fromSolar(d, t.m, t.y);
          const cn = (lech + d - 1) % 7 === 6;
          const cuoi = d === t.d;
          return (
            <span key={d} className={`o-ngay${cn ? ' cn' : ''}${cuoi ? ' ngay-cuoi' : ''}`} aria-label={cuoi ? `Ngày cưới, ${d} tháng ${t.m}` : undefined}>
              {cuoi && (
                <svg className="vong-muc" viewBox="0 0 60 48" aria-hidden="true">
                  <path pathLength={1} d={VONG} />
                </svg>
              )}
              <b>{d}</b>
              <i>{a.day === 1 ? `${a.day}/${a.month}` : a.day}</i>
            </span>
          );
        })}
      </div>
      <p className="lich-chu-thich">Số nhỏ là ngày âm lịch</p>
    </div>
  );
}

function DemNguoc({ sk, tenDoi }: { sk: SongHyEvent; tenDoi: string }) {
  const m = useMemo(() => moc(sk), [sk]);
  const [con, setCon] = useState(() => m.getTime() - Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setCon(m.getTime() - Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [m]);
  const nChinh = ngay(sk.ngay, sk.gio);
  const ket = new Date(m.getTime() + 4 * 3600 * 1000);
  const tieuDe = `${sk.ten} ${tenDoi}`;
  const noi = `${sk.noi}, ${sk.diaChi}`;
  const gg =
    'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + enc(tieuDe) +
    `&dates=${gioUTC(m)}/${gioUTC(ket)}&location=${enc(noi)}` +
    '&details=' + enc('Trân trọng kính mời bạn đến chung vui cùng gia đình chúng tôi.');

  const taiIcs = () => {
    const esc = (s: string) => s.replace(/([,;\\])/g, '\\$1');
    const noiDung = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Vows//Thiep cuoi//VI', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
      `UID:${gioUTC(m)}-${Math.random().toString(36).slice(2)}@vows`, `DTSTAMP:${gioUTC(new Date())}`,
      `DTSTART:${gioUTC(m)}`, `DTEND:${gioUTC(ket)}`, `SUMMARY:${esc(tieuDe)}`, `LOCATION:${esc(noi)}`,
      `DESCRIPTION:${esc('Trân trọng kính mời bạn đến chung vui cùng gia đình chúng tôi.')}`,
      'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', `DESCRIPTION:${esc(tieuDe)}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR',
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob([noiDung], { type: 'text/calendar;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'thiep-cuoi.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const xong = con <= 0;
  const s = Math.max(0, Math.floor(con / 1000));
  const cuoiHomNay = new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10) === sk.ngay;
  return (
    <article className="giay rv">
      <GiayNen kieu="tron" khung={false} hat={5} />
      <div className="tieu-de">
        <h2 id="td-dem-nguoc" className="nhan">Đếm ngược</h2>
        <p className="chu-ky">Ngày chung đôi</p>
      </div>
      {xong ? (
        <p className="dong-ho-xong">{cuoiHomNay ? 'Hôm nay là ngày vui!' : 'Cảm ơn bạn đã cùng chung vui'}</p>
      ) : (
        <div className="dong-ho" role="timer">
          {[
            ['Ngày', pad(Math.floor(s / 86400))],
            ['Giờ', pad(Math.floor((s % 86400) / 3600))],
            ['Phút', pad(Math.floor((s % 3600) / 60))],
            ['Giây', pad(s % 60)],
          ].map(([nhan, so]) => (
            <div key={nhan}>
              <b>{so}</b>
              <span>{nhan}</span>
            </div>
          ))}
        </div>
      )}
      <Lich t={nChinh} />
      <div className="nut-hang">
        <a className="nut nut-vien" href={gg} target="_blank" rel="noopener noreferrer">
          <svg aria-hidden="true"><use href="#shg-i-lich" /></svg>Google Calendar
        </a>
        <button className="nut nut-vien" type="button" onClick={taiIcs}>
          <svg aria-hidden="true"><use href="#shg-i-tai" /></svg>Lịch máy (.ics)
        </button>
      </div>
    </article>
  );
}

function Album({ anh }: { anh: string[] }) {
  const hopRef = useRef<HTMLDivElement>(null);
  const [xem, setXem] = useState<number | null>(null);
  const [dem, setDem] = useState(0);

  const buoc = () => {
    const the = hopRef.current?.querySelectorAll<HTMLElement>('.anh-in');
    if (!the || the.length < 2) return the?.[0]?.offsetWidth ?? 1;
    return (the[1]?.offsetLeft ?? 0) - (the[0]?.offsetLeft ?? 0);
  };
  const hienTai = () => {
    const hop = hopRef.current;
    if (!hop) return 0;
    return Math.max(0, Math.min(anh.length - 1, Math.round(hop.scrollLeft / buoc())));
  };
  const den = (i: number) => {
    const j = (i + anh.length) % anh.length;
    hopRef.current?.scrollTo({ left: j * buoc(), behavior: prefersReduce() ? 'auto' : 'smooth' });
  };

  // Lật ảnh xem lớn bằng phím
  useEffect(() => {
    if (xem === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setXem(null);
      if (e.key === 'ArrowLeft') setXem((i) => ((i ?? 0) - 1 + anh.length) % anh.length);
      if (e.key === 'ArrowRight') setXem((i) => ((i ?? 0) + 1) % anh.length);
    };
    document.body.classList.add('shg-locked');
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('shg-locked');
    };
  }, [xem, anh.length]);

  return (
    <section className="muc" id="album" aria-labelledby="td-album">
      <div className="tieu-de tren-vai rv">
        <h2 id="td-album" className="nhan">Album ảnh</h2>
        <p className="chu-ky">Khoảnh khắc của chúng mình</p>
      </div>
      <div
        ref={hopRef}
        className="ban-in rv"
        tabIndex={0}
        aria-label="Album ảnh, vuốt ngang để xem"
        onScroll={() => setDem(hienTai())}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') { e.preventDefault(); den(hienTai() - 1); }
          if (e.key === 'ArrowRight') { e.preventDefault(); den(hienTai() + 1); }
        }}
      >
        {anh.map((src, i) => (
          <button
            key={src}
            type="button"
            className="anh-in anh-in-bang"
            style={{ ['--xoay' as string]: `${[-1.4, 1.1, -0.6, 1.5, -1.1, 0.7, -1.6, 1.2, -0.8][i % 9]}deg`, ['--bang' as string]: `${i % 2 ? 4 : -3}deg` } as CSSProperties}
            aria-label={`Ảnh ${i + 1} trên ${anh.length}, nhấn để xem lớn`}
            onClick={() => (i === hienTai() ? setXem(i) : den(i))}
          >
            <img src={`${IMG}/${src}`} alt="" loading={i < 3 ? 'eager' : 'lazy'} decoding="async" draggable={false} />
          </button>
        ))}
      </div>
      <div className="ban-in-dk rv">
        <button className="nut-tron" type="button" aria-label="Ảnh trước" onClick={() => den(hienTai() - 1)}>
          <svg aria-hidden="true"><use href="#shg-i-trai" /></svg>
        </button>
        <span className="ban-in-dem" aria-live="polite">
          {pad(dem + 1)} / {pad(anh.length)}
        </span>
        <button className="nut-tron" type="button" aria-label="Ảnh sau" onClick={() => den(hienTai() + 1)}>
          <svg aria-hidden="true"><use href="#shg-i-phai" /></svg>
        </button>
      </div>

      {xem !== null && (
        <div
          className="xem-anh"
          role="dialog"
          aria-modal="true"
          aria-label="Xem ảnh"
          onClick={(e) => { if (e.target === e.currentTarget) setXem(null); }}
        >
          <button className="nut-dong" type="button" aria-label="Đóng" onClick={() => setXem(null)}>
            <svg aria-hidden="true"><use href="#shg-i-dong" /></svg>
          </button>
          <button className="nut-tron xem-truoc" type="button" aria-label="Ảnh trước" onClick={() => setXem((xem - 1 + anh.length) % anh.length)}>
            <svg aria-hidden="true"><use href="#shg-i-trai" /></svg>
          </button>
          <figure className="anh-in xem-khung">
            <img src={`${IMG}/${anh[xem]}`} alt={`Ảnh cưới ${xem + 1}`} />
          </figure>
          <button className="nut-tron xem-sau" type="button" aria-label="Ảnh sau" onClick={() => setXem((xem + 1) % anh.length)}>
            <svg aria-hidden="true"><use href="#shg-i-phai" /></svg>
          </button>
          <span className="xem-dem">
            {pad(xem + 1)} / {pad(anh.length)}
          </span>
        </div>
      )}
    </section>
  );
}

function SuKien({ data }: { data: SongHyData }) {
  const ds = data.suKien;
  const cacNgay = Array.from(new Set(ds.map((s) => s.ngay)));
  const coPhu = ds.some((s) => s.gioKhaiTiec);
  return (
    <>
      <div className="tieu-de">
        <h2 id="td-thu-moi" className="nhan">Thư mời</h2>
        <p className="chu-ky">Lễ thành hôn</p>
      </div>
      <div className="hai-ho">
        <div>
          <p className="nhan">Nhà trai</p>
          <p className="ten-ph">{data.nhaTrai.bo}</p>
          <p className="ten-ph">{data.nhaTrai.me}</p>
          <p className="dia-chi-nho">{data.nhaTrai.diaChi}</p>
        </div>
        <span className="vach" />
        <div>
          <p className="nhan">Nhà gái</p>
          <p className="ten-ph">{data.nhaGai.bo}</p>
          <p className="ten-ph">{data.nhaGai.me}</p>
          <p className="dia-chi-nho">{data.nhaGai.diaChi}</p>
        </div>
      </div>
      <p className="bao-tin">{data.loiBaoTin}</p>
      <div className="doi-ten">
        <div className="mot-ten">
          <span className="nhan">{data.chuRe.vaiVe}</span>
          <span className="ten-viet">{data.chuRe.hoTen}</span>
        </div>
        <span className="va">&amp;</span>
        <div className="mot-ten">
          <span className="nhan">{data.coDau.vaiVe}</span>
          <span className="ten-viet">{data.coDau.hoTen}</span>
        </div>
      </div>
      {cacNgay.length === 1 && (() => {
        const n = ngay(cacNgay[0] ?? '');
        return (
          <>
            <div className="ngay-lon" aria-label={`${THU[n.thu]}, ngày ${n.d} tháng ${n.m} năm ${n.y}`}>
              <span className="ngay-thu">{THU[n.thu]}</span>
              <span className="ngay-so">{pad(n.d)}</span>
              <span className="ngay-thang">
                Tháng {pad(n.m)}
                <br />
                {n.y}
              </span>
            </div>
            <p className="am-lich">Tức {amLichChu(n)}</p>
          </>
        );
      })()}
      <div className={`su-kien-ds${ds.length === 2 ? ' hai' : ''}`}>
        {ds.map((sk) => {
          const n = ngay(sk.ngay);
          return (
            <div key={sk.ten} className="su-kien">
              <h3>{sk.ten}</h3>
              <p className="gio">{sk.gio}</p>
              {sk.gioKhaiTiec ? <p className="phu">khai tiệc {sk.gioKhaiTiec}</p> : coPhu ? <p className="phu" aria-hidden="true" /> : null}
              {cacNgay.length > 1 && <p className="phu">{`${THU[n.thu]} · ${ngayNgan(n)}`}</p>}
              <p className="noi">{sk.noi}</p>
              <p className="dc">{sk.diaChi}</p>
            </div>
          );
        })}
      </div>
    </>
  );
}

function DiaDiem({ data }: { data: SongHyData }) {
  const ds: SongHyEvent[] = [];
  const daCo = new Set<string>();
  data.suKien.forEach((sk) => {
    const k = `${sk.noi}|${sk.diaChi}`;
    if (!daCo.has(k)) { daCo.add(k); ds.push(sk); }
  });
  return (
    <section className="muc" id="dia-diem" aria-labelledby="td-dia-diem">
      <div className="tieu-de tren-vai rv">
        <h2 id="td-dia-diem" className="nhan">Địa điểm</h2>
        <p className="chu-ky">Rất mong được đón bạn</p>
      </div>
      <div className="dia-diem-ds">
        {ds.map((sk, i) => {
          const q = sk.timBanDo || `${sk.noi}, ${sk.diaChi}`;
          const mo = `https://www.google.com/maps/search/?api=1&query=${enc(q)}`;
          const di = `https://www.google.com/maps/dir/?api=1&destination=${enc(q)}`;
          return (
            <article key={sk.noi} className="giay dia-diem rv">
              <GiayNen kieu="tron" khung={false} hat={i + 20} />
              {data.banDoTrucTiep ? (
                <div className="ban-do">
                  <iframe title={`Bản đồ ${sk.noi}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={`https://www.google.com/maps?q=${enc(q)}&output=embed`} />
                </div>
              ) : (
                <a className="ban-do" href={mo} target="_blank" rel="noopener noreferrer" aria-label={`Mở bản đồ tới ${sk.noi}`}>
                  <span style={{ position: 'absolute', inset: 0 }} dangerouslySetInnerHTML={{ __html: banDoMuc(i, sk.noi) }} />
                  <span className="ban-do-nhan">
                    <svg aria-hidden="true"><use href="#shg-i-ngoai" /></svg>Google Maps
                  </span>
                </a>
              )}
              <p className="nhan">{`${sk.ten} · ${sk.gio}`}</p>
              <h3>{sk.noi}</h3>
              <p>{sk.diaChi}</p>
              <div className="nut-hang">
                <a className="nut nut-vien" href={di} target="_blank" rel="noopener noreferrer">
                  <svg aria-hidden="true"><use href="#shg-i-dan-duong" /></svg>Chỉ đường
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function SoLuuBut({ data }: { data: SongHyData }) {
  const KHOA = `vows-songhy:${boDau(data.chuRe.ten + data.coDau.ten).replace(/\s/g, '').toLowerCase()}`;
  const [cuaToi, setCuaToi] = useState<{ ten: string; loi: string; luc: number }[]>(() => loadKho(`${KHOA}:loi-chuc`));
  const [moRong, setMoRong] = useState(false);
  const [moi, setMoi] = useState(false);
  const [ten, setTen] = useState('');
  const [loi, setLoi] = useState('');
  const [bao, setBao] = useState('');
  const lanTruoc = useRef(-1);

  const tat = [...cuaToi, ...data.loiChucMau.map((c) => ({ ...c, luc: 0 }))];
  const hien = moRong ? tat : tat.slice(0, 4);

  const goiY = () => {
    if (!data.goiYLoiChuc.length) return;
    let i: number;
    do { i = Math.floor(Math.random() * data.goiYLoiChuc.length); } while (data.goiYLoiChuc.length > 1 && i === lanTruoc.current);
    lanTruoc.current = i;
    setLoi(data.goiYLoiChuc[i] ?? '');
    setBao('');
  };

  const gui = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const t = ten.trim();
    const l = loi.trim();
    if (!t) { setBao('Bạn cho cô dâu chú rể biết tên nhé.'); return; }
    if (!l) { setBao('Bạn viết đôi lời chúc, hoặc chọn Gợi ý lời chúc nhé.'); return; }
    setBao('');
    const danh = [{ ten: t, loi: l, luc: Date.now() }, ...cuaToi].slice(0, 50);
    setCuaToi(danh);
    ghiKho(`${KHOA}:loi-chuc`, danh);
    setMoi(true);
    setLoi('');
  };

  return (
    <section className="muc" id="luu-but" aria-labelledby="td-luu-but">
      <div className="tieu-de tren-vai rv">
        <h2 id="td-luu-but" className="nhan">Sổ lưu bút</h2>
        <p className="chu-ky">Đôi lời gửi cô dâu chú rể</p>
      </div>
      <form className="giay form-but rv" onSubmit={gui} noValidate>
        <GiayNen kieu="tron" khung={false} hat={31} />
        <label className="dong-ke">
          <span>Tên của bạn</span>
          <input value={ten} onChange={(e) => setTen(e.target.value)} type="text" maxLength={60} autoComplete="name" />
        </label>
        <label className="dong-ke">
          <span>Lời chúc</span>
          <textarea value={loi} onChange={(e) => setLoi(e.target.value)} rows={3} maxLength={500} />
        </label>
        <p className="loi-bao" role="alert">{bao}</p>
        <div className="form-hang">
          <button className="nut-chu" type="button" onClick={goiY}>
            <svg aria-hidden="true"><use href="#shg-i-but" /></svg>Gợi ý lời chúc
          </button>
          <button className="nut nut-do" type="submit">Gửi lời chúc</button>
        </div>
      </form>
      <ul className="loi-chuc-ds" aria-live="polite">
        {hien.map((c, i) => (
          <li key={`${c.ten}-${i}`} className={`loi-chuc${moi && i === 0 ? ' moi' : ''}`}>
            <div className="loi-chuc-dau">
              <b>{c.ten}</b>
              {c.luc ? <time dateTime={new Date(c.luc).toISOString()}>{tuongDoi(c.luc)}</time> : null}
            </div>
            <p>{c.loi}</p>
          </li>
        ))}
      </ul>
      {!moRong && tat.length > 4 && (
        <button className="nut-chu nut-chu-vang" type="button" onClick={() => setMoRong(true)}>
          Xem thêm lời chúc
        </button>
      )}
    </section>
  );
}

function PhieuHoiAm({ data, khach, tenDoi }: { data: SongHyData; khach: string; tenDoi: string }) {
  const KHOA = `vows-songhy:${boDau(data.chuRe.ten + data.coDau.ten).replace(/\s/g, '').toLowerCase()}`;
  const cfg = data.xacNhan;
  const han = ngay(cfg.hanChot);
  const [da, setDa] = useState<{ ten: string; den: 'co' | 'khong'; so: number; luc: number } | null>(() => {
    const cu = loadKho<{ ten: string; den: 'co' | 'khong'; so: number; luc: number }>(`${KHOA}:xac-nhan`);
    return cu[0] ?? null;
  });
  const [ten, setTen] = useState(khach);
  const [den, setDen] = useState<'co' | 'khong' | ''>('');
  const [ben, setBen] = useState<'trai' | 'gai' | ''>('');
  const [so, setSo] = useState(1);
  const [nhan, setNhan] = useState('');
  const [bao, setBao] = useState('');
  const [dongDau, setDongDau] = useState(false);

  const gui = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!ten.trim()) { setBao('Bạn điền tên giúp gia đình nhé.'); return; }
    if (!den) { setBao('Bạn đánh dấu Đến chung vui hoặc Rất tiếc nhé.'); return; }
    setBao('');
    const x = { ten: ten.trim(), den, so: den === 'co' ? so : 0, luc: Date.now(), ben, nhan: nhan.trim() };
    ghiKho(`${KHOA}:xac-nhan`, [x]);
    setDa(x);
    setDongDau(true);
  };

  if (da) {
    const d = new Date(da.luc);
    return (
      <section className="muc" id="xac-nhan" aria-labelledby="td-xac-nhan">
        <article className="giay giay-khung rv">
          <GiayNen kieu="tron" khung hat={41} />
          <div className="da-gui">
            <ConDau ngayIn={`${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`} ten={tenDoi} />
            <h3 className={dongDau ? 'dong' : ''}>Cảm ơn {da.ten}</h3>
            <p>
              {da.den === 'co'
                ? `Gia đình rất vui được đón ${da.so > 1 ? `${da.so} người` : 'bạn'}. Hẹn gặp vào ${THU[ngay(data.suKien[0]?.ngay ?? '').thu]?.toLowerCase()}, ${ngayNgan(ngay(data.suKien[0]?.ngay ?? ''))}.`
                : 'Tiếc quá! Cảm ơn bạn đã báo cho gia đình. Bạn vẫn có thể gửi lời chúc ở sổ lưu bút nhé.'}
            </p>
            <button className="nut-chu" type="button" onClick={() => setDa(null)}>Sửa phiếu hồi âm</button>
          </div>
        </article>
      </section>
    );
  }

  return (
    <section className="muc" id="xac-nhan" aria-labelledby="td-xac-nhan">
      <article className="giay giay-khung rv">
        <GiayNen kieu="tron" khung hat={41} />
        <div className="tieu-de">
          <h2 id="td-xac-nhan" className="nhan">Phiếu hồi âm</h2>
          <p className="chu-ky">Xác nhận tham dự</p>
        </div>
        <p className="phieu-han">Xin vui lòng hồi âm trước ngày {ngayNgan(han)}</p>
        <form className="form-phieu" onSubmit={gui} noValidate>
          <label className="dong-ke">
            <span>Họ và tên</span>
            <input value={ten} onChange={(e) => setTen(e.target.value)} type="text" maxLength={60} autoComplete="name" />
          </label>
          <fieldset className="nhom-tick">
            <legend>Bạn sẽ</legend>
            <button type="button" className="o-tick" aria-pressed={den === 'co'} onClick={() => setDen('co')}>
              <span className="o-vuong"><svg viewBox="0 0 30 24" aria-hidden="true"><path pathLength={1} d={TICK} /></svg></span>
              Đến chung vui
            </button>
            <button type="button" className="o-tick" aria-pressed={den === 'khong'} onClick={() => setDen('khong')}>
              <span className="o-vuong"><svg viewBox="0 0 30 24" aria-hidden="true"><path pathLength={1} d={TICK} /></svg></span>
              Rất tiếc, không thể đến
            </button>
          </fieldset>
          {den === 'co' && (
            <div className="khi-den">
              <fieldset className="nhom-tick">
                <legend>Số người tham dự</legend>
                <div className="so-nguoi">
                  <button type="button" aria-label="Bớt một người" disabled={so <= 1} onClick={() => setSo((v) => Math.max(1, v - 1))}>−</button>
                  <output aria-live="polite">{so}</output>
                  <button type="button" aria-label="Thêm một người" disabled={so >= cfg.soNguoiToiDa} onClick={() => setSo((v) => Math.min(cfg.soNguoiToiDa, v + 1))}>+</button>
                </div>
              </fieldset>
              <fieldset className="nhom-tick ngang">
                <legend>Bạn là khách của</legend>
                <button type="button" className="o-tick" aria-pressed={ben === 'trai'} onClick={() => setBen('trai')}>
                  <span className="o-vuong"><svg viewBox="0 0 30 24" aria-hidden="true"><path pathLength={1} d={TICK} /></svg></span>Nhà trai
                </button>
                <button type="button" className="o-tick" aria-pressed={ben === 'gai'} onClick={() => setBen('gai')}>
                  <span className="o-vuong"><svg viewBox="0 0 30 24" aria-hidden="true"><path pathLength={1} d={TICK} /></svg></span>Nhà gái
                </button>
              </fieldset>
            </div>
          )}
          <label className="dong-ke">
            <span>Lời nhắn (không bắt buộc)</span>
            <textarea value={nhan} onChange={(e) => setNhan(e.target.value)} rows={2} maxLength={300} />
          </label>
          <p className="loi-bao" role="alert">{bao}</p>
          <button className="nut nut-do" type="submit">Gửi phiếu hồi âm</button>
        </form>
      </article>
    </section>
  );
}

// Ảnh QR VietQR, có chữ Hỷ ở giữa
async function taoQR(text: string): Promise<string> {
  const canvas = document.createElement('canvas');
  await QRCode.toCanvas(canvas, text, { width: 480, margin: 2, errorCorrectionLevel: 'Q', color: { dark: '#2b1a16', light: '#ffffff' } });
  const g = canvas.getContext('2d');
  if (!g) return canvas.toDataURL('image/png');
  const S = canvas.width;
  const cx = S / 2;
  const R = S * 0.085;
  g.beginPath(); g.arc(cx, cx, R + S * 0.007, 0, Math.PI * 2); g.fillStyle = '#ffffff'; g.fill();
  g.beginPath(); g.arc(cx, cx, R, 0, Math.PI * 2); g.fillStyle = '#9a1d22'; g.fill();
  const w = R * 1.18;
  const sc = w / 100;
  g.save();
  g.translate(cx - w / 2, cx - (96 * sc) / 2 + 3 * sc);
  g.scale(sc, sc);
  g.fillStyle = '#f4ecde';
  g.fill(new Path2D(HY));
  g.restore();
  return canvas.toDataURL('image/png');
}

function MungCuoi({ data }: { data: SongHyData }) {
  const [chon, setChon] = useState<number | null>(null);
  const [qr, setQr] = useState<Record<number, string>>({});
  const [ghi, setGhi] = useState('');
  const [copy, setCopy] = useState('');
  const truoc = useRef<HTMLElement | null>(null);

  const mo = (i: number) => {
    truoc.current = document.activeElement as HTMLElement | null;
    setChon(i);
    document.body.classList.add('shg-locked');
    if (!qr[i]) {
      const x = data.mungCuoi[i];
      if (x) taoQR(vietQR(x.bin, x.stk, data.noiDungChuyenKhoan)).then((url) => setQr((q) => ({ ...q, [i]: url })));
    }
  };
  const dong = () => {
    setChon(null);
    document.body.classList.remove('shg-locked');
    truoc.current?.focus({ preventScroll: true });
  };
  const chep = (text: string) => {
    const xong = () => setCopy(`Đã sao chép: ${text}`);
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(xong, () => setCopy(text));
    else setCopy(text);
  };

  const x = chon !== null ? data.mungCuoi[chon] : undefined;

  return (
    <section className="muc" id="mung-cuoi" aria-labelledby="td-mung-cuoi">
      <div className="tieu-de tren-vai rv">
        <h2 id="td-mung-cuoi" className="nhan">Hộp mừng cưới</h2>
        <p className="chu-ky">Gửi chút quà mừng</p>
      </div>
      <div className="phong-bao-ds rv">
        {data.mungCuoi.map((m, i) => (
          <button key={m.ben} type="button" className="phong-bao" aria-label={`Mở phong bao mừng ${m.ben}`} onClick={() => { setGhi(''); mo(i); }}>
            <svg className="phong-bao-hy" aria-hidden="true"><use href="#shg-i-hy" /></svg>
            <span className="phong-bao-chu">
              <small>Mừng</small>
              <b className="nhu-chu">{m.ben}</b>
            </span>
          </button>
        ))}
      </div>
      <p className="goi-y-nho rv">Chạm vào phong bao để mở</p>

      {x && chon !== null && (
        <div className="tam-che" onClick={(e) => { if (e.target === e.currentTarget) dong(); }}>
          <div className="bang" role="dialog" aria-modal="true" aria-label={`Mừng cưới ${x.ben}`} tabIndex={-1}>
            <div className="bang-dau">
              <h3 className="nhan">Mừng cưới</h3>
              <button className="nut-dong" type="button" aria-label="Đóng" onClick={dong}>
                <svg aria-hidden="true"><use href="#shg-i-dong" /></svg>
              </button>
            </div>
            <div className="the-chon" role="tablist">
              {data.mungCuoi.map((m, i) => (
                <button key={m.ben} type="button" role="tab" aria-selected={i === chon} onClick={() => { setChon(i); if (!qr[i]) taoQR(vietQR(m.bin, m.stk, data.noiDungChuyenKhoan)).then((url) => setQr((q) => ({ ...q, [i]: url }))); }}>
                  {m.ben}
                </button>
              ))}
            </div>
            <div className="qr-in">{qr[chon] ? <img src={qr[chon]} alt={`Mã QR chuyển khoản mừng ${x.ben}`} /> : null}</div>
            <p className="qr-goi-y">Quét bằng ứng dụng ngân hàng · nhấn giữ ảnh để lưu</p>
            <dl className="tk-ds">
              <div className="tk-dong"><dt>Ngân hàng</dt><dd>{x.nganHang}</dd></div>
              <div className="tk-dong">
                <dt>Số tài khoản</dt>
                <dd className="so">{x.stk}</dd>
                <button className="nut-chep" type="button" aria-label="Sao chép số tài khoản" onClick={() => chep(x.stk)}>
                  <svg aria-hidden="true"><use href="#shg-i-chep" /></svg>
                </button>
              </div>
              <div className="tk-dong"><dt>Chủ tài khoản</dt><dd>{x.chuTk}</dd></div>
              <div className="tk-dong">
                <dt>Nội dung</dt>
                <dd>{data.noiDungChuyenKhoan}</dd>
                <button className="nut-chep" type="button" aria-label="Sao chép nội dung chuyển khoản" onClick={() => chep(data.noiDungChuyenKhoan)}>
                  <svg aria-hidden="true"><use href="#shg-i-chep" /></svg>
                </button>
              </div>
            </dl>
            <p className="loi-bao" role="status">{copy || ghi}</p>
          </div>
        </div>
      )}
    </section>
  );
}

/* =========================================================
   Trang chính
   ========================================================= */
export default function SongHyBanGiay({ data = songHyData, embedded = false }: { data?: SongHyData; embedded?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const amRef = useRef<HTMLAudioElement>(null);
  const [params] = useState(() => new URLSearchParams(typeof window === 'undefined' ? '' : window.location.search));
  const khachParam = (params.get('khach') || params.get('k') || '').trim().slice(0, 80);
  const khach = khachParam || data.khachMacDinh;
  const boQuaBia = embedded || params.has('mo');

  const [bia, setBia] = useState<'dong' | 'dang-mo' | 'mo'>(boQuaBia ? 'mo' : 'dong');
  const [coNhac, setCoNhac] = useState(false);
  const [dangPhat, setDangPhat] = useState(false);

  const tenDoi = `${data.chuRe.ten} & ${data.coDau.ten}`;
  const skChinh = data.suKien.find((s) => s.demNguoc) ?? data.suKien[data.suKien.length - 1];
  const nChinh = useMemo(() => (skChinh ? ngay(skChinh.ngay, skChinh.gio) : ngay('2026-01-01')), [skChinh]);
  const aChinh = fromSolar(nChinh.d, nChinh.m, nChinh.y);

  // Ẩn màn mở khi đã mở, khóa cuộn trong lúc màn mở còn hiện
  useEffect(() => {
    if (bia === 'mo') return;
    document.body.classList.add('shg-locked');
    return () => document.body.classList.remove('shg-locked');
  }, [bia]);

  // Hiện dần các khối khi cuộn tới (bắt đầu sau khi mở thiệp)
  useEffect(() => {
    const root = rootRef.current;
    if (bia !== 'mo' || !root) return;
    const els = Array.from(root.querySelectorAll<HTMLElement>('.rv'));
    if (prefersReduce() || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('hien'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('hien'); io.unobserve(en.target); } }),
      { threshold: 0.1, rootMargin: '0px 0px -6% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [bia]);

  // Nhạc: tạm dừng khi chuyển tab, phát lại khi quay lại
  useEffect(() => {
    const onVis = () => {
      const a = amRef.current;
      if (!a || !data.nhac) return;
      if (document.hidden) {
        setDangPhat(!a.paused);
        a.pause();
      } else if (dangPhat) {
        void a.play().catch(() => undefined);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [data.nhac, dangPhat]);

  const batNhac = () => {
    const a = amRef.current;
    if (!a || !data.nhac) return;
    void a.play().then(
      () => setDangPhat(true),
      () => setDangPhat(false),
    );
  };
  const tatNhac = () => {
    amRef.current?.pause();
    setDangPhat(false);
  };

  const moThiep = () => {
    if (bia !== 'dong') return;
    batNhac();
    setBia('dang-mo');
    const tg = prefersReduce() ? 50 : 2100;
    window.setTimeout(() => {
      setBia('mo');
      setCoNhac(!!data.nhac);
      window.scrollTo(0, 0);
    }, tg);
  };

  const anhBia = `${IMG}/${data.anhBia}`;

  return (
    <div ref={rootRef} className={`shg-page js${bia === 'mo' ? ' da-mo-thiep' : ''}`}>
      <svg className="kho-svg" width={0} height={0} aria-hidden="true">
        <defs>
          <pattern id="shg-vanKem" patternUnits="userSpaceOnUse" width="512" height="512">
            <image href={`${IMG}/giay-kem.jpg`} width="512" height="512" />
          </pattern>
          <pattern id="shg-vanTrang" patternUnits="userSpaceOnUse" width="512" height="512">
            <image href={`${IMG}/giay-trang.jpg`} width="512" height="512" />
          </pattern>
          <pattern id="shg-vanDo" patternUnits="userSpaceOnUse" width="512" height="512">
            <image href={`${IMG}/giay-do.jpg`} width="512" height="512" />
          </pattern>
          <pattern id="shg-vanNhu" patternUnits="userSpaceOnUse" width="256" height="256">
            <image href={`${IMG}/nhu-vang.jpg`} width="256" height="256" />
          </pattern>
        </defs>
        <g dangerouslySetInnerHTML={{ __html: SPRITE }} />
      </svg>

      {bia !== 'mo' && (
        <div className={`bia${bia === 'dang-mo' ? ' dang-mo' : ''}`} role="dialog" aria-modal="true" aria-label="Thiệp mời">
          <div className="bia-noi">
            <div className="bia-dau">
              <svg className="hy-nhu" aria-hidden="true"><use href="#shg-i-hy" /></svg>
              <p className="nhan nhu-chu">Thiệp mời cưới</p>
              <h1 className="bia-ten nhu-chu">
                <span>{data.chuRe.ten}</span>
                <em>&amp;</em>
                <span>{data.coDau.ten}</span>
              </h1>
              <p className="bia-ngay nhu-chu">{`${THU[nChinh.thu]} · ${ngayNgan(nChinh)}`}</p>
            </div>

            <button className="phong-bi" type="button" aria-label="Mở phong bì thiệp" onClick={moThiep}>
              <span className="pb-lung" />
              <span className="pb-thu">
                <svg className="pb-thu-hy" aria-hidden="true"><use href="#shg-i-hy" /></svg>
                <span className="pb-thu-loi">Trân trọng kính mời</span>
                <span className="pb-thu-khach">{khach}</span>
              </span>
              <span className="pb-tui">
                <span className="pb-tui-chu">
                  <small>Kính gửi</small>
                  <b>{khach}</b>
                </span>
              </span>
              <span className="pb-nap" />
              <span className="pb-dau">
                <svg aria-hidden="true"><use href="#shg-i-hy" /></svg>
              </span>
            </button>

            <button className="nut nut-nhu nut-mo" type="button" onClick={moThiep}>Mở thiệp</button>
            <p className="bia-goi-y">Thiệp có nhạc nền, bạn bật âm thanh nhé</p>
          </div>
        </div>
      )}

      {data.nhac && <audio ref={amRef} src={data.nhac} preload="none" loop onPlay={() => setDangPhat(true)} onPause={() => setDangPhat(false)} />}
      {!embedded && coNhac && (
        <button
          className="nut-nhac"
          type="button"
          aria-label="Bật/tắt nhạc nền"
          aria-pressed={dangPhat}
          onClick={() => (dangPhat ? tatNhac() : batNhac())}
        >
          <span className="song" aria-hidden="true"><i /><i /><i /></span>
          <svg className="not-nhac" aria-hidden="true"><use href="#shg-i-nhac" /></svg>
        </button>
      )}

      <main className="trang">
        <header className="hero">
          <div className="hero-noi">
            <svg className="hy-nhu rv" aria-hidden="true"><use href="#shg-i-hy" /></svg>
            <p className="nhan nhu-chu rv">Lễ thành hôn</p>
            <p className="hero-ten nhu-chu rv">
              <span>{data.chuRe.ten}</span>
              <em>&amp;</em>
              <span>{data.coDau.ten}</span>
            </p>
            <figure className="anh-in anh-in-goc hero-anh rv">
              <img src={anhBia} alt="Ảnh cưới của cô dâu và chú rể" decoding="async" />
            </figure>
            <p className="hero-ngay nhu-chu rv">{`${THU[nChinh.thu]} · ${pad(nChinh.d)}.${pad(nChinh.m)}.${nChinh.y}`}</p>
            <p className="hero-am rv">{`Tức ngày ${aChinh.day} tháng ${aChinh.month} năm ${aChinh.yearName}`}</p>
          </div>
        </header>

        <div className="noi-dung">
          <section className="muc" id="thu-moi" aria-labelledby="td-thu-moi">
            <Giay khung hat={2}>
              <SuKien data={data} />
            </Giay>
          </section>

          <Album anh={data.album} />

          <section className="muc" id="dem-nguoc" aria-labelledby="td-dem-nguoc">
            {skChinh && <DemNguoc sk={skChinh} tenDoi={tenDoi} />}
          </section>

          <DiaDiem data={data} />

          <section className="muc muc-sat" id="trang-phuc" aria-labelledby="td-trang-phuc">
            <div className="tieu-de tren-vai rv">
              <h2 id="td-trang-phuc" className="nhan">Trang phục gợi ý</h2>
              <p className="ghi-chu-vai">{data.trangPhuc.ghiChu}</p>
            </div>
            <ul className="mau-vai rv">
              {data.trangPhuc.mau.map((m) => (
                <li key={m.ten}>
                  <span className="mau-manh">
                    <i style={{ ['--mau' as string]: m.ma, clipPath: rangCua(16, 4) } as CSSProperties} />
                  </span>
                  <span>{m.ten}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="muc" id="lich-trinh" aria-labelledby="td-lich-trinh">
            <Giay doi hat={51}>
              <div className="tieu-de">
                <h2 id="td-lich-trinh" className="nhan">Chương trình</h2>
                <p className="chu-ky">Lịch trình ngày cưới</p>
              </div>
              <ol className="chuong-trinh">
                {data.lichTrinh.map((x) => (
                  <li key={x.gio}>
                    <span className="ct-gio">{x.gio}</span>
                    <span className="ct-cham" aria-hidden="true" />
                    <span className="ct-viec">{x.viec}</span>
                  </li>
                ))}
              </ol>
            </Giay>
          </section>

          <SoLuuBut data={data} />

          <PhieuHoiAm data={data} khach={khachParam} tenDoi={tenDoi} />

          <MungCuoi data={data} />

          <footer className="cam-on">
            <div className="cam-on-noi rv">
              <svg className="hy-nhu" aria-hidden="true"><use href="#shg-i-hy" /></svg>
              <p className="cam-on-chu nhu-chu">Cảm ơn</p>
              <p className="cam-on-loi">{data.loiCamOn}</p>
              <p className="cam-on-ten nhu-chu">
                <span>{tenDoi}</span>
                <span>{ngayNgan(nChinh)}</span>
              </p>
              <p className="cam-on-vows">Thiệp cưới online · Vows</p>
            </div>
          </footer>
        </div>
      </main>
    </div>
  );
}
