import type { WeddingData } from '../../designs/catalog/minimalism-dark-red/Invitation';
import type { PublicEventDto, PublicInvitationDto, PublicMediaDto } from '../../services/public.service';

const WEEKDAYS = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

// Tên ngân hàng theo mã BIN thường gặp. Mã khác thì hiện thẳng mã BIN.
const BANK_NAMES: Record<string, string> = {
  '970436': 'Vietcombank',
  '970415': 'VietinBank',
  '970418': 'BIDV',
  '970405': 'Agribank',
  '970407': 'Techcombank',
  '970422': 'MB',
  '970416': 'ACB',
  '970432': 'VPBank',
  '970423': 'TPBank',
  '970403': 'Sacombank',
};

const HOST_LINE = 'Trân trọng báo tin\nLễ Thành Hôn của con chúng tôi';

// Ghép tên cha và mẹ, bỏ trống
const parent = (p: { full_name?: string | null } | null | undefined): string => p?.full_name?.trim() ?? '';

type PersonLike = {
  full_name?: string | null;
  display_name?: string | null;
  father?: { full_name?: string | null } | null;
  mother?: { full_name?: string | null } | null;
  family_address?: string | null;
} | null | undefined;

function person(p: PersonLike) {
  const full = p?.full_name?.trim() || p?.display_name?.trim() || '';
  return {
    full,
    short: p?.display_name?.trim() || full,
    parents: [parent(p?.father), parent(p?.mother)] as [string, string],
    hometown: p?.family_address?.trim() ?? '',
  };
}

// Chọn sự kiện làm lễ (không phải tiệc) và tiệc. Thiếu thì dùng sự kiện đầu tiên.
function pickEvents(events: PublicEventDto[]) {
  const ceremony = events.find((e) => e.event_type !== 'reception') ?? events[0];
  const reception = events.find((e) => e.event_type === 'reception') ?? events[0];
  return { ceremony, reception };
}

// Thời điểm bắt đầu theo múi giờ Việt Nam, dạng ISO
const startIsoOf = (e: PublicEventDto): string => `${e.event_date}T${e.start_time ?? '00:00'}:00+07:00`;

// Dòng âm lịch lấy từ máy chủ (đã tính sẵn)
function lunarLine(e: PublicEventDto): string {
  const l = e.lunar_date;
  if (!l) return '';
  return `(Tức ngày ${l.day} tháng ${l.month}${l.is_leap_month ? ' nhuận' : ''} năm ${l.year_name})`;
}

const weekdayOf = (iso: string | null): string => (iso ? WEEKDAYS[new Date(`${iso}T00:00:00`).getDay()] ?? '' : '');

// Ảnh theo id, bỏ các id không có file
function urlsOf(ids: (string | null | undefined)[], byId: Record<string, PublicMediaDto>): string[] {
  return ids.map((id) => (id ? byId[id]?.url : undefined)).filter((u): u is string => !!u);
}

/** Chuyển dữ liệu thiệp đã đăng từ API sang dạng mà mẫu Minimalism cần. Yêu cầu có ít nhất một sự kiện. */
export function toWeddingData(inv: PublicInvitationDto): WeddingData | null {
  if (inv.events.length === 0) return null;
  const { ceremony, reception } = pickEvents(inv.events);
  const byId = inv.media_by_id;
  const couple = inv.content.couple;
  const groom = person(couple?.groom);
  const bride = person(couple?.bride);

  const photos = urlsOf(inv.gallery.map((g) => g.media_id), byId);
  const heroPhoto = urlsOf([inv.cover_media_id, inv.groom_photo_media_id, inv.bride_photo_media_id], byId)[0] ?? '';
  const music = urlsOf([inv.music_media_id], byId)[0];

  const gifts = (inv.content.gifts ?? []).map((g) => ({
    role: g.recipient_side === 'groom' ? 'Chú Rể' : 'Cô Dâu',
    bank: BANK_NAMES[g.bank_bin] ?? g.bank_bin,
    account: g.account_number,
    holder: g.account_holder,
    qrSrc: '',
  }));

  return {
    groom,
    bride,
    saveTheDate: 'Save The Date',
    ceremony: {
      startIso: startIsoOf(ceremony),
      timeLabel: ceremony.start_time ?? '',
      weekday: weekdayOf(ceremony.event_date),
      lunarDate: lunarLine(ceremony),
      hostLine: HOST_LINE,
    },
    reception: {
      arriveTime: reception.start_time ?? '',
      startTime: reception.start_time ?? '',
      weekday: weekdayOf(reception.event_date),
      venueName: reception.venue_name ?? '',
      venueAddress: reception.address ?? '',
    },
    // Các phần này chưa có dữ liệu từ máy chủ: để trống thì mẫu ẩn phần đó
    schedule: [],
    dressCode: [],
    photos,
    heroPhoto,
    gifts,
    guestbook: [],
    footerLine: 'Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi!',
    music,
  };
}
