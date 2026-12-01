import type { TemplateModule } from '../../types';
import SongHyBanGiay from './Invitation';

// Thẻ xem trước trong modal dùng chế độ embedded: không có màn mở phong bì và nút nhạc.
// Trang demo toàn màn hình dùng đầy đủ tính năng.
const template: TemplateModule = {
  meta: {
    slug: 'song-hy-ban-giay',
    name: 'Song Hỷ · Bản giấy',
    style: 'Truyền thống',
    badges: ['new'],
    addedAt: '2026-12-01',
    description: 'Thiệp như bộ thiệp giấy thật trên khăn lanh đỏ: nhũ vàng ép, phong bì đỏ và chữ Hỷ.',
    tags: ['Truyền thống', 'Đỏ'],
    features: [
      'Tùy chỉnh nội dung',
      'Google Maps',
      'Album ảnh',
      'Xác nhận tham dự',
      'Sổ lưu bút',
      'QR mừng cưới',
      'Thêm vào lịch',
    ],
    preview: { from: '#f4ecde', to: '#5e0d12', accent: '#d6b571' },
  },
  Component: () => <SongHyBanGiay embedded />,
  DemoPage: SongHyBanGiay,
};

export default template;
