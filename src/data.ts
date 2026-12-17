/* Dữ liệu dùng chung cho trang POE 2: league, rate thu mua Divine / Mirror (USDT).
   ⚠️ CẬP NHẬT RATE THU MUA TẠI ĐÂY — số bên dưới là rate mẫu, admin chốt lại trên Discord trước mỗi lần trade. */

export type Lang = 'vi' | 'en';
export type L = { vi: string; en: string };
export const l = (vi: string, en: string): L => ({ vi, en });

export const DISCORD = 'https://discord.com/users/1425141567257055313';
export const USDT_VND = 26200; // 1 USDT ≈ 26.200 VNĐ (chỉ để hiển thị tham khảo, thanh toán bằng USDT)
/* Rate Việt hiện tại cho Divine Orb (VNĐ / 1 Divine):
   - BÁN: 9.4k (người chơi bán Divine cho team)
   - MUA: 12k (người chơi mua Divine từ team) */
export const DIVINE_SELL_VND = 9400;
export const DIVINE_BUY_VND = 12000;

export interface League {
  code: string;
  name: L;
  sub: L;
  divine: number; // USDT trả cho 1 Divine Orb (người bán nhận)
  mirror: number; // USDT trả cho 1 Mirror of Kalandra (người bán nhận)
  divineBuy: number; // USDT người mua trả cho 1 Divine Orb
  mirrorBuy: number; // USDT người mua trả cho 1 Mirror of Kalandra
}

/* Chỉ còn 1 server: mùa giải mới Conquerors of Wraeclast (POE 2 1.0).
   Đổi tên league / rate ở đây khi sang mùa mới. */
export const LEAGUES: League[] = [
  {
    code: 'wraeclast',
    name: l('Conquerors of Wraeclast', 'Conquerors of Wraeclast'),
    sub: l('Mùa giải mới · Softcore', 'New league · Softcore'),
    divine: DIVINE_SELL_VND / USDT_VND, // USDT / 1 Divine — quy đổi từ rate bán 9.4k VNĐ
    mirror: 300, // USDT / 1 Mirror — giá team thu mua
    divineBuy: DIVINE_BUY_VND / USDT_VND, // USDT / 1 Divine — quy đổi từ rate mua 12k VNĐ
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

/* Ngôn ngữ không phải tiếng Việt hiển thị giá bằng USDT.
   Rate USDT lấy 4 chữ số thập phân, thành tiền tính bằng chính số đã làm tròn đó
   để "số lượng × rate hiển thị" ra đúng số tiền. */
export const roundUsdtRate = (n: number) => Math.round(n * 1e4) / 1e4;
export const fmtUsdtRate = (n: number) =>
  roundUsdtRate(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 });

export const fmtVnd = (n: number, lang: Lang) =>
  lang === 'vi' ? n.toLocaleString('vi-VN') + ' đ' : n.toLocaleString('en-US') + ' VND';

/* Rút gọn kiểu người chơi hay gọi: 9400 -> "9.4k" */
export const fmtVndK = (vnd: number) =>
  (vnd / 1000).toLocaleString('en-US', { maximumFractionDigits: 2 }) + 'k';
