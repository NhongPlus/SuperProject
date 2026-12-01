// Tạo chuỗi VietQR (chuẩn EMVCo / NAPAS 247) để app ngân hàng quét được.
// Port từ tien-ich.js của mẫu thiệp Song Hỷ.

function tlv(id: string, value: string): string {
  const len = String(value.length);
  return id + (len.length < 2 ? '0' + len : len) + value;
}

// CRC-16/CCITT-FALSE, cuối chuỗi VietQR
export function crc16(s: string): string {
  let crc = 0xffff;
  for (let i = 0; i < s.length; i++) {
    crc ^= s.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1;
      crc &= 0xffff;
    }
  }
  return ('0000' + crc.toString(16).toUpperCase()).slice(-4);
}

// Bỏ dấu tiếng Việt, chỉ giữ chữ không dấu, số và khoảng trắng
export function boDau(s: string): string {
  return String(s || '')
    .normalize('NFD')
    .replace(/\p{Mn}/gu, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^A-Za-z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** bin: mã ngân hàng (vd 970436), stk: số tài khoản, noiDung: lời nhắn (tự bỏ dấu), soTien: tuỳ chọn */
export function vietQR(bin: string, stk: string, noiDung: string, soTien?: number): string {
  const nguoiNhan = tlv('00', bin) + tlv('01', stk);
  const taiKhoan = tlv('00', 'A000000727') + tlv('01', nguoiNhan) + tlv('02', 'QRIBFTTA');
  let s = tlv('00', '01') + tlv('01', soTien ? '12' : '11') + tlv('38', taiKhoan) + tlv('53', '704');
  if (soTien) s += tlv('54', String(Math.round(soTien)));
  s += tlv('58', 'VN');
  const nd = boDau(noiDung).slice(0, 50);
  if (nd) s += tlv('62', tlv('08', nd));
  s += '6304';
  return s + crc16(s);
}
