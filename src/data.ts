/* Dữ liệu dùng chung cho trang POE 2: league, rate thu mua Divine / Mirror (USDT).
   ⚠️ CẬP NHẬT RATE THU MUA TẠI ĐÂY — số bên dưới là rate mẫu, admin chốt lại trên Discord trước mỗi lần trade. */

export type Lang = 'vi' | 'en';
export type L = { vi: string; en: string };
export const l = (vi: string, en: string): L => ({ vi, en });

export const DISCORD = 'https://discord.gg/t2fPyUPGY';
export const USDT_VND = 26500; // 1 USDT ≈ 26.500 VNĐ (chỉ để hiển thị tham khảo, thanh toán bằng USDT)

export interface League {
  code: string;
  name: L;
  sub: L;
  divine: number; // USDT trả cho 1 Divine Orb
  mirror: number; // USDT trả cho 1 Mirror of Kalandra
}

/* Tên league hiện tại đổi theo mùa — sửa name/sub cho đúng league đang chạy. */
export const LEAGUES: League[] = [
  { code: 'LEAGUE_SC', name: l('League hiện tại', 'Current league'), sub: l('Softcore', 'Softcore'), divine: 0.25, mirror: 300 },
  { code: 'LEAGUE_HC', name: l('League hiện tại', 'Current league'), sub: l('Hardcore', 'Hardcore'), divine: 0.35, mirror: 420 },
  { code: 'STANDARD', name: l('Standard', 'Standard'), sub: l('Vĩnh viễn', 'Permanent'), divine: 0.15, mirror: 200 },
  { code: 'HARDCORE', name: l('Hardcore', 'Hardcore'), sub: l('Vĩnh viễn', 'Permanent'), divine: 0.2, mirror: 260 },
];

export type CurrencyId = 'divine' | 'mirror';

export const CURRENCIES: { id: CurrencyId; name: L; icon: string; unit: L }[] = [
  { id: 'divine', name: l('Divine Orb', 'Divine Orb'), icon: './divine.png', unit: l('Divine', 'Divine') },
  { id: 'mirror', name: l('Mirror of Kalandra', 'Mirror of Kalandra'), icon: './mirror.png', unit: l('Mirror', 'Mirror') },
];

export const rateOf = (league: League, cur: CurrencyId) => (cur === 'mirror' ? league.mirror : league.divine);

export const fmtUsdt = (n: number, dec = 2) =>
  n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + ' USDT';

export const fmtRate = (n: number) => fmtUsdt(n, n < 10 ? 2 : 0);

export const fmtVnd = (n: number, lang: Lang) =>
  lang === 'vi' ? n.toLocaleString('vi-VN') + ' đ' : n.toLocaleString('en-US') + ' VND';
