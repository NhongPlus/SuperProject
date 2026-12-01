import type { TemplateModule } from '../../types';
import VuonXanhInvitation from './Invitation';

// Thẻ xem trước trong modal dùng chế độ embedded: không có màn mở thiệp và nút nhạc.
// Trang demo toàn màn hình dùng đầy đủ tính năng.
const template: TemplateModule = {
  meta: {
    slug: 'vuon-xanh',
    name: 'Vườn Xanh',
    style: 'Vườn xanh',
    badges: ['new'],
    addedAt: '2026-12-01',
    description: 'Thiệp xanh rêu nhẹ nhàng, khung vòm và lịch tháng, hợp tiệc cưới ngoài trời.',
    tags: ['Vườn xanh', 'Tối giản'],
    features: [
      'Tùy chỉnh nội dung',
      'Google Maps',
      'Album ảnh',
      'Xác nhận tham dự',
      'Sổ lưu bút',
      'QR mừng cưới',
      'Thêm vào lịch',
    ],
    preview: { from: '#f3f4ec', to: '#2e4a30', accent: '#557147' },
  },
  Component: () => <VuonXanhInvitation embedded />,
  DemoPage: VuonXanhInvitation,
};

export default template;
