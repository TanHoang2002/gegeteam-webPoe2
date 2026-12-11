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
  divine: number; // USDT trả cho 1 Divine Orb (người bán nhận)
  mirror: number; // USDT trả cho 1 Mirror of Kalandra (người bán nhận)
  divineBuy: number; // USDT người mua trả cho 1 Divine Orb
  mirrorBuy: number; // USDT người mua trả cho 1 Mirror of Kalandra
}

/* Chỉ còn 1 server: NEW (league mùa mới).
   Đổi tên league / rate ở đây khi sang mùa mới. */
export const LEAGUES: League[] = [
  {
    code: 'NEW',
    name: l('NEW LEAGUE', 'NEW LEAGUE'),
    sub: l('Server mới · Softcore', 'New server · Softcore'),
    divine: 0.25, // USDT / 1 Divine — giá team thu mua
    mirror: 300, // USDT / 1 Mirror — giá team thu mua
    divineBuy: 0.3, // USDT / 1 Divine — giá team bán ra
    mirrorBuy: 340, // USDT / 1 Mirror — giá team bán ra
  },
];

export type CurrencyId = 'divine' | 'mirror';

export const CURRENCIES: { id: CurrencyId; name: L; icon: string; unit: L }[] = [
  { id: 'divine', name: l('Divine Orb', 'Divine Orb'), icon: './divine.png', unit: l('Divine', 'Divine') },
  { id: 'mirror', name: l('Mirror of Kalandra', 'Mirror of Kalandra'), icon: './mirror.png', unit: l('Mirror', 'Mirror') },
];

export const rateOf = (league: League, cur: CurrencyId) => (cur === 'mirror' ? league.mirror : league.divine);
export const buyRateOf = (league: League, cur: CurrencyId) =>
  cur === 'mirror' ? league.mirrorBuy : league.divineBuy;

export const fmtUsdt = (n: number, dec = 2) =>
  n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + ' USDT';

export const fmtRate = (n: number) => fmtUsdt(n, n < 10 ? 2 : 0);

export const fmtVnd = (n: number, lang: Lang) =>
  lang === 'vi' ? n.toLocaleString('vi-VN') + ' đ' : n.toLocaleString('en-US') + ' VND';
