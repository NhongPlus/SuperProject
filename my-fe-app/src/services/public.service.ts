import { request } from './http';
import type { InvitationContentDto, RecipientSide } from './invitation.service';

// Khớp với PublicInvitationResponse và PublicEventResponse trong đặc tả (tag public)
export type PublicEventDto = {
  id: string;
  event_type: string;
  host_side: string;
  event_name: string | null;
  event_date: string | null;
  start_time: string | null;
  end_time: string | null;
  timezone: string;
  venue_name: string | null;
  address: string | null;
  maps_url: string | null;
  display_name: string;
  lunar_date: PublicLunarDto | null;
};

export type PublicLunarDto = {
  day: number;
  month: number;
  year: number;
  is_leap_month: boolean;
  year_name: string;
};

export type PublicMediaDto = {
  kind: string;
  url: string;
  width: number | null;
  height: number | null;
};

export type PublicAlbumDto = { id: string; title: string; position: number };

export type PublicInvitationDto = {
  slug: string;
  template_key: string;
  side: RecipientSide | null;
  content_schema_version: number;
  content: InvitationContentDto;
  events: PublicEventDto[];
  cover_media_id: string | null;
  groom_photo_media_id: string | null;
  bride_photo_media_id: string | null;
  music_media_id: string | null;
  albums: PublicAlbumDto[];
  gallery: { media_id: string; album_id: string | null }[];
  media_by_id: Record<string, PublicMediaDto>;
  published_at: string;
  updated_at: string;
};

export const publicService = {
  // Trang khách: không cần đăng nhập. side tùy chọn để xem bản của nhà trai hoặc nhà gái.
  get: (slug: string, side?: RecipientSide, signal?: AbortSignal) =>
    request<PublicInvitationDto>(
      `/public/invitations/${encodeURIComponent(slug)}${side ? `?side=${side}` : ''}`,
      { auth: false, signal },
    ),
};