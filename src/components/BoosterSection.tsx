import React, { useMemo, useRef, useState } from 'react';
import './booster-wow.css';
import { DISCORD, LEAGUES, Lang, L, l } from '../data';

/* Phần dịch vụ boosting POE 2, bố cục giống trang AION 2 / WoW Forever:
   cột danh mục bên trái, thẻ dịch vụ có ảnh, trang chi tiết có biểu mẫu + tóm tắt đơn.
   Dịch vụ căn bản: leveling, chạy act, Ascendancy 4 điểm. Cao cấp: build acc, craft gear.
   Khách chốt đơn qua Discord, thanh toán bằng USDT. */

export type BoosterCategoryType = 'leveling' | 'campaign' | 'ascendancy' | 'premium';
type Cat = BoosterCategoryType | 'all';

interface Option { id: string; label: L; tag?: L }
interface Product {
  id: string;
  cat: BoosterCategoryType;
  img: string;
  hot?: boolean;
  name: L;
  bullets: L[];
  desc: L;
  gets: L[];
  time?: L;
  unit?: 'hour' | 'order';
  options?: { label: L; list: Option[] };
  goal?: boolean;
}

/* Ảnh đã có sẵn trong bộ nhớ đệm thì hiện ngay, còn lại mờ dần khi tải xong */
const fadeIn = (img: HTMLImageElement | null) => { if (img && img.complete && img.naturalWidth) img.classList.add('is-loaded'); };

const PRODUCTS: Product[] = [
  {
    id: 'leveling-full', cat: 'leveling', img: 'booster.webp', hot: true,
    name: l('Leveling 1–100 theo mốc', 'Leveling 1–100 by milestone'),
    bullets: [l('Cày từ level hiện tại tới mốc bạn chọn', 'From your current level to the milestone you pick'), l('Đánh theo đúng build của bạn', 'Played following your build'), l('Cập nhật tiến độ bằng ảnh chụp', 'Progress updates with screenshots')],
    desc: l('Team cày nhân vật của bạn từ level hiện tại lên mốc lựa chọn (tối đa 100), đánh theo build bạn yêu cầu. Loot và phần thưởng nhiệm vụ giữ nguyên trên account.',
      'We level your character from where it is now to the milestone you pick (up to 100), playing your build. All loot and quest rewards stay on your account.'),
    gets: [l('Nhân vật đạt mốc level đã chọn', 'Your character at the level milestone you chose'), l('Quest & phần thưởng đi kèm hoàn thành', 'Quests and their rewards completed'), l('Cập nhật tiến độ trong suốt quá trình', 'Progress updates along the way')],
    time: l('Tùy mốc level', 'Depends on the milestone'),
    options: {
      label: l('Chọn mốc level', 'Choose a level milestone'),
      list: [
        { id: 'lv50', label: l('Level 1–50 · Khởi đầu', 'Level 1–50 · Starter') },
        { id: 'lv65', label: l('Level 50–65 · Xong campaign', 'Level 50–65 · Campaign done') },
        { id: 'lv80', label: l('Level 65–80 · Vào endgame', 'Level 65–80 · Into endgame'), tag: l('Được chọn nhiều', 'Most popular') },
        { id: 'lv90', label: l('Level 80–90 · Tối ưu farm', 'Level 80–90 · Farm optimised') },
        { id: 'lv100', label: l('Level 90–100 · Đỉnh cao', 'Level 90–100 · The top'), tag: l('VIP Endgame', 'VIP Endgame') },
      ],
    },
  },
  {
    id: 'leveling-hour', cat: 'leveling', img: 'boost/duel.webp', unit: 'hour',
    name: l('Cày cấp theo giờ', 'Leveling per hour'),
    bullets: [l('Bạn chọn số giờ cày', 'You choose the hours'), l('Farm tại bãi tốt nhất theo level', 'Best spots for your level'), l('Loot giữ trên account của bạn', 'Loot stays on your account')],
    desc: l('Cày cấp theo giờ tại bãi farm tốt nhất cho level hiện tại, linh hoạt cho nhân vật mới hoặc đang dở dang.', 'Hourly leveling on the best spots for your current level — flexible for new or half-finished characters.'),
    gets: [l('Cày đủ số giờ đã đặt', 'Farmed for the hours you booked'), l('Toàn bộ loot rơi giữ trên account', 'All drops stay on your account'), l('Ảnh chụp trước và sau', 'Before and after screenshots')],
  },
  {
    id: 'act-full', cat: 'campaign', img: 'boost/world.webp', hot: true,
    name: l('Full Campaign Act 1–3 + Cruel', 'Full Campaign Act 1–3 + Cruel'),
    bullets: [l('Trọn vẹn 6 act (3 thường + 3 Cruel)', 'All 6 acts (3 normal + 3 Cruel)'), l('Xong quest & phần thưởng', 'Quests and rewards done'), l('Bàn giao nhân vật sẵn sàng endgame', 'Handed over ready for endgame')],
    desc: l('Team chạy trọn vẹn campaign POE 2: Act 1–3 và cả ba act Cruel, gom đủ quest reward và passive point để nhân vật bước thẳng vào endgame.',
      'We run the whole POE 2 campaign: Acts 1–3 plus all three Cruel acts, collecting quest rewards and passive points so your character steps straight into endgame.'),
    gets: [l('Campaign 6 act hoàn thành', 'The 6-act campaign completed'), l('Quest reward & passive point đầy đủ', 'Quest rewards and passive points collected'), l('Cập nhật tiến độ từng act', 'Progress updates act by act')],
    time: l('1 – 3 ngày', '1 – 3 days'),
  },
  {
    id: 'act-single', cat: 'campaign', img: 'boost/land.webp',
    name: l('Chạy lẻ từng Act', 'Single act runs'),
    bullets: [l('Chọn đúng act bạn đang kẹt', 'Pick the act you are stuck on'), l(' Act thường hoặc Cruel', 'Normal or Cruel acts'), l('Xong act, giao lại nhân vật', 'Act done, character handed back')],
    desc: l('Kéo giúp bạn một act bất kỳ — thường hoặc Cruel — khi bạn không có thời gian hoặc kẹt ở đoạn khó.', 'We carry you through any single act — normal or Cruel — when you are short on time or stuck on a hard stretch.'),
    gets: [l('Act đã chọn hoàn thành', 'The act you chose, completed'), l('Quest reward trong act nhận đủ', 'Quest rewards inside the act claimed')],
    options: {
      label: l('Chọn act', 'Choose an act'),
      list: [
        { id: 'a1', label: l('Act 1', 'Act 1') },
        { id: 'a2', label: l('Act 2', 'Act 2') },
        { id: 'a3', label: l('Act 3', 'Act 3') },
        { id: 'c1', label: l('Cruel Act 1', 'Cruel Act 1') },
        { id: 'c2', label: l('Cruel Act 2', 'Cruel Act 2') },
        { id: 'c3', label: l('Cruel Act 3', 'Cruel Act 3') },
      ],
    },
  },
  {
    id: 'cruel-full', cat: 'campaign', img: 'boost/clash.webp',
    name: l('Cruel Act 1–3', 'Cruel Act 1–3'),
    bullets: [l('Dành cho nhân vật đã xong Act 1–3', 'For characters done with Acts 1–3'), l('Chuẩn bị bước vào endgame', 'Prepared to enter endgame'), l('Giữ nguyên build & loot', 'Build and loot untouched')],
    desc: l('Hoàn thành ba act Cruel cho nhân vật đã xong campaign thường, sẵn sàng mở endgame và Ascendancy.', 'We finish the three Cruel acts for a character that already cleared the normal campaign, ready for endgame and Ascendancy.'),
    gets: [l('Cruel Act 1–3 hoàn thành', 'Cruel Acts 1–3 completed'), l('Quest reward Cruel nhận đủ', 'Cruel quest rewards claimed')],
    time: l('1 – 2 ngày', '1 – 2 days'),
  },
  {
    id: 'sekhemas', cat: 'ascendancy', img: 'boost/crystal.webp',
    name: l('Trial of the Sekhemas (2 điểm)', 'Trial of the Sekhemas (2 points)'),
    bullets: [l('Hoàn thành Trial of the Sekhemas', 'Trial of the Sekhemas completed'), l('Nhận 2 điểm Ascendancy', '2 Ascendancy points earned'), l('Cộng điểm theo build của bạn', 'Points allocated for your build')],
    desc: l('Team chạy Trial of the Sekhemas giúp bạn để mở 2 điểm Ascendancy đầu tiên, cộng điểm đúng theo build đang chơi.', 'We run the Trial of the Sekhemas for you to unlock your first 2 Ascendancy points, allocated for your build.'),
    gets: [l('Trial hoàn thành, mở 2 điểm', 'Trial done, 2 points unlocked'), l('Điểm Ascendancy cộng theo yêu cầu', 'Ascendancy points allocated as requested'), l('Ảnh chụp khi hoàn thành', 'Screenshot proof when done')],
  },
  {
    id: 'chaos', cat: 'ascendancy', img: 'boost/fire.webp',
    name: l('Trial of Chaos (2 điểm)', 'Trial of Chaos (2 points)'),
    bullets: [l('Hoàn thành Trial of Chaos', 'Trial of Chaos completed'), l('Nhận 2 điểm Ascendancy còn lại', 'The remaining 2 Ascendancy points'), l('An toàn, không mất đồ', 'Safe, nothing lost')],
    desc: l('Team vượt Trial of Chaos giúp bạn, lấy nốt 2 điểm Ascendancy còn lại để hoàn thiện bộ 4 điểm.', 'We clear the Trial of Chaos for you, taking the remaining 2 Ascendancy points to complete the set of 4.'),
    gets: [l('Trial of Chaos hoàn thành', 'Trial of Chaos completed'), l('2 điểm Ascendancy mở khóa', '2 Ascendancy points unlocked'), l('Ảnh chụp khi hoàn thành', 'Screenshot proof when done')],
  },
  {
    id: 'asc-full', cat: 'ascendancy', img: 'card-lab.webp', hot: true,
    name: l('Full 4 điểm Ascendancy', 'Full 4 Ascendancy points'),
    bullets: [l('Cả Sekhemas + Chaos trong một đơn', 'Sekhemas + Chaos in one order'), l('Đủ 4 điểm Ascendancy', 'All 4 Ascendancy points'), l('Cộng điểm theo build của bạn', 'Points allocated for your build')],
    desc: l('Trọn gói hai trial: Trial of the Sekhemas và Trial of Chaos, mở đủ 4 điểm Ascendancy và cộng điểm đúng build bạn chọn.', 'Both trials in one package: Trial of the Sekhemas and Trial of Chaos, unlocking all 4 Ascendancy points allocated to your build.'),
    gets: [l('4 điểm Ascendancy đầy đủ', 'All 4 Ascendancy points'), l('Điểm cộng theo build yêu cầu', 'Points allocated to the build you asked for'), l('Cập nhật tiến độ từng trial', 'Progress updates per trial')],
    time: l('1 – 2 ngày', '1 – 2 days'),
  },
  {
    id: 'build-acc', cat: 'premium', img: 'boost/duo.webp', goal: true,
    name: l('Build Account trọn gói', 'Full account build'),
    bullets: [l('League start hoặc endgame', 'League start or endgame'), l('Level + gear + passive theo build', 'Level + gear + passives for the build'), l('Tối ưu để farm ngay khi nhận', 'Optimised to farm right away')],
    desc: l('Dịch vụ cao cấp: team xây dựng account hoàn chỉnh theo build bạn chọn — từ leveling, campaign, Ascendancy tới gear và passive, bàn giao sẵn sàng farm endgame.',
      'Premium service: we build a complete account around the build you pick — leveling, campaign, Ascendancy, gear and passives — handed over ready to farm endgame.'),
    gets: [l('Account hoàn chỉnh theo build yêu cầu', 'A complete account built to your spec'), l('Gear & passive tối ưu cho chiến thuật farm', 'Gear and passives tuned for your farm strategy'), l('Báo giá & lộ trình rõ trước khi làm', 'Clear quote and roadmap before we start')],
  },
  {
    id: 'craft-gear', cat: 'premium', img: 'card-items.webp', goal: true,
    name: l('Craft Gear Endgame', 'Endgame gear crafting'),
    bullets: [l('Vũ khí, giáp, trang sức theo build', 'Weapons, armour, jewellery for your build'), l('Opt cao, base chuẩn', 'High rolls, clean bases'), l('Báo giá trước khi craft', 'Quote before crafting')],
    desc: l('Dịch vụ cao cấp: chế tạo và tối ưu trang bị endgame cho build của bạn — chọn base, craft opt và hoàn thiện từng món theo ngân sách đã chốt.',
      'Premium service: we craft and optimise endgame gear for your build — picking bases, rolling mods and finishing each piece within the agreed budget.'),
    gets: [l('Trang bị endgame theo yêu cầu', 'Endgame gear as requested'), l('Opt được chốt trước khi craft', 'Mods agreed before crafting'), l('Bàn giao trong game kèm ảnh chụp', 'Handed over in game with screenshots')],
  },
  {
    id: 'custom', cat: 'premium', img: 'card-custom.webp', goal: true,
    name: l('Đơn theo yêu cầu', 'Custom order'),
    bullets: [l('Mọi thứ chưa có trong danh sách', 'Anything not on the list'), l('Mô tả mục tiêu của bạn', 'Describe your goal'), l('Lên kế hoạch cùng team', 'Plan it with the team')],
    desc: l('Có ý tưởng khác? Mô tả mục tiêu, team sẽ trao đổi và lên kế hoạch cùng bạn. Thanh toán bằng USDT sau khi chốt giá.', 'Have something else in mind? Describe it and we will plan it with you. Paid in USDT once the price is agreed.'),
    gets: [l('Kế hoạch theo yêu cầu của bạn', 'A plan built around your request'), l('Chốt giá rõ ràng trước khi bắt đầu', 'Clear price agreed before we start'), l('Theo dõi tiến độ từng bước', 'Progress updates at every step')],
  },
];

const CATS: { id: BoosterCategoryType; label: L }[] = [
  { id: 'leveling', label: l('Cày cấp', 'Leveling') },
  { id: 'campaign', label: l('Chạy Act', 'Act runs') },
  { id: 'ascendancy', label: l('Ascendancy', 'Ascendancy') },
  { id: 'premium', label: l('Cao cấp', 'Premium') },
];

const UI = {
  vi: {
    eyebrow: 'Dịch vụ GeGe Team · Nhà Cáo', title: 'Boosting & dịch vụ POE 2',
    lede: 'Leveling, chạy act, mở 4 điểm Ascendancy và dịch vụ cao cấp như build account, craft gear. Chọn dịch vụ, điền thông tin rồi gửi tóm tắt đơn cho team qua Discord — thanh toán bằng USDT.',
    side: 'POE 2', all: 'Tất cả', ask: 'Đặt câu hỏi', search: 'Tìm dịch vụ boosting...', top: 'Ưu đãi nổi bật', results: 'Kết quả tìm kiếm',
    none: 'Không tìm thấy dịch vụ. Thử từ khóa khác hoặc chọn danh mục.', price: 'Giá', neg: 'Thương lượng', order: 'Đặt đơn', from: 'Từ',
    back: 'Tất cả dịch vụ', desc: 'Mô tả', gets: 'Bạn sẽ nhận được', flex: 'Linh hoạt', flexD: 'Thời gian hoàn thành dự kiến — xác nhận với team trên Discord trước khi đơn bắt đầu.', time: 'Thời gian',
    league: 'League', char: 'Tên nhân vật (không bắt buộc)', charPh: 'Để team tìm đúng nhân vật', goal: 'Mô tả yêu cầu', goalPh: 'Level hiện tại, build đang chơi và điều bạn muốn đạt...',
    notes: 'Ghi chú (không bắt buộc)', notesPh: 'Giờ chơi, điều cần tránh, bất cứ điều gì team nên biết...',
    sum: 'Tóm tắt đơn hàng', svc: 'Dịch vụ', opt: 'Lựa chọn', total: 'Tổng cộng', totalNeg: 'Liên hệ chúng tôi trên Discord để chốt giá (USDT) trước khi bắt đầu',
    pay: 'Thanh toán bằng USDT (TRC20 / BEP20). Thông tin thanh toán gửi trong Discord sau khi chốt đơn; trang web không nhận tiền.',
    copy: 'Sao chép tóm tắt đơn', discord: 'Liên hệ Discord để đặt đơn', copied: 'Đã sao chép! Dán vào Discord để đặt đơn.', copyFail: 'Không sao chép được, hãy bôi đen và sao chép thủ công.',
    unit: { hour: 'Số giờ', order: 'Số đơn' }, per: { hour: 'giờ', order: 'đơn' },
    head: 'GeGe Team — đơn POE 2', brandSub: 'POE 2 Boosting',
  },
  en: {
    eyebrow: 'GeGe Team · Fox House services', title: 'POE 2 boosting & services',
    lede: 'Leveling, act runs, all 4 Ascendancy points and premium services like full account builds and gear crafting. Pick a service, fill in your details and send the order summary to the team on Discord — paid in USDT.',
    side: 'POE 2', all: 'All', ask: 'Ask a question', search: 'Search boosting services...', top: 'Top offers', results: 'Search results',
    none: 'No services found. Try another word or pick a category.', price: 'Price', neg: 'Negotiable', order: 'Order', from: 'From',
    back: 'All services', desc: 'Description', gets: "What you'll get", flex: 'Flexible', flexD: 'Estimated completion time — confirmed with the team on Discord before the order starts.', time: 'Time',
    league: 'League', char: 'Character name (optional)', charPh: 'So the team finds the right character', goal: 'Describe your request', goalPh: 'Your current level, the build you play and what you want to reach...',
    notes: 'Notes (optional)', notesPh: 'Play times, things to avoid, anything we should know...',
    sum: 'Order summary', svc: 'Service', opt: 'Option', total: 'Total', totalNeg: 'Contact us on Discord to agree the price (USDT) before we start',
    pay: 'Paid in USDT (TRC20 / BEP20). Payment details are shared on Discord after the order is confirmed; this site never takes payments.',
    copy: 'Copy order summary', discord: 'Contact Discord to place order', copied: 'Copied! Paste it into Discord to place your order.', copyFail: "Couldn't copy. Select the summary text manually.",
    unit: { hour: 'Hours', order: 'Orders' }, per: { hour: 'hour', order: 'order' },
    head: 'GeGe Team — POE 2 order', brandSub: 'POE 2 Boosting',
  },
};

interface BoosterSectionProps {
  lang?: Lang;
}

export const BoosterSection: React.FC<BoosterSectionProps> = ({ lang = 'vi' }) => {
  const u = UI[lang];
  const tr = (x: L) => x[lang];
  const rootRef = useRef<HTMLDivElement>(null);
  const [cat, setCat] = useState<Cat>('all');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);

  const scrollTop = () => rootRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const mainRef = useRef<HTMLDivElement>(null);
  /* Đổi danh mục: nếu đầu lưới thẻ đã bị cuộn qua thì cuộn mượt về đầu lưới (trừ thanh danh mục dính trên điện thoại) */
  const pickCat = (c: Cat) => {
    setCat(c); setQuery('');
    requestAnimationFrame(() => {
      const el = (rootRef.current?.querySelector('.bw-view') as HTMLElement | null) || mainRef.current; if (!el) return;
      const bar = window.innerWidth <= 960 ? 70 : 16;
      const top = el.getBoundingClientRect().top;
      if (top < bar) window.scrollTo({ top: window.scrollY + top - bar, behavior: 'smooth' });
    });
  };
  const open = (id: string) => { setOpenId(id); requestAnimationFrame(scrollTop); };
  const close = () => { setOpenId(null); requestAnimationFrame(scrollTop); };

  const card = (p: Product, i: number) => (
    <button type="button" key={p.id} className="bw-card" onClick={() => open(p.id)}>
      <div className="bw-art-wrap">
        <img className="bw-art" src={`./${p.img}`} alt="" loading="lazy" decoding="async" ref={fadeIn} onLoad={e => e.currentTarget.classList.add('is-loaded')} />
        <h3>{tr(p.name)}</h3>
      </div>
      <div className="bw-cbody">
        <ul>{p.bullets.map((b, i) => <li key={i}>{tr(b)}</li>)}</ul>
        <div className="bw-cfoot">
          <span className="bw-price"><small>{u.price}</small><b>{u.neg}</b></span>
          <span className="bw-order-btn">{u.order}</span>
        </div>
      </div>
    </button>
  );

  const q = query.trim().toLowerCase();
  const results = useMemo(
    () => (q ? PRODUCTS.filter(p => [p.name, ...p.bullets, p.desc].some(x => x.vi.toLowerCase().includes(q) || x.en.toLowerCase().includes(q))) : []),
    [q],
  );

  const product = PRODUCTS.find(p => p.id === openId);

  return (
    <div className="bw" ref={rootRef}>
      {product ? (
        <Detail key={product.id} p={product} lang={lang} onBack={close} />
      ) : (
        <div className="bw-layout">
          <aside className="bw-sidebar">
            <p className="bw-side-label"><img src="./gegeteam-logo.webp" alt="" width={22} height={22} /><span>{u.side}</span></p>
            <div className="bw-side-list" role="group" aria-label="Categories">
              {CATS.map(c => (
                <button type="button" key={c.id} aria-pressed={cat === c.id} onClick={() => pickCat(c.id)}>
                  {tr(c.label)}<span className="cnt">{PRODUCTS.filter(p => p.cat === c.id).length}</span>
                </button>
              ))}
              <button type="button" aria-pressed={cat === 'all'} onClick={() => pickCat('all')}>
                {u.all}<span className="cnt">{PRODUCTS.length}</span>
              </button>
            </div>
            <a className="bw-ask" href={DISCORD} target="_blank" rel="noopener noreferrer">
              <span className="bw-ask-mail" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 6.5 8.5 6.5 8.5-6.5" /></svg></span>
              <span className="bw-ask-line">{u.ask}</span>
              <svg className="bw-ask-pen" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M17 3.5a2.1 2.1 0 0 1 3 3L8 18.5l-4 1 1-4Z" /><path d="m15 5.5 3 3" /></svg>
            </a>
          </aside>

          <div className="bw-main" ref={mainRef}>
            <div className="bw-hero">
              <img className="bw-hero-fox" src="./gegeteam-logo.webp" alt="" />
              <p className="bw-eyebrow">{u.eyebrow}</p>
              <h2>{u.title}</h2>
              <p className="bw-lede">{u.lede}</p>
              <div className="bw-search">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                <input type="text" value={query} onChange={e => setQuery(e.target.value)} placeholder={u.search} aria-label={u.search} />
              </div>
            </div>

            <div className="bw-view" key={q ? 'q' : cat}>
            {q ? (
              <section className="bw-cat-section">
                <h3 className="bw-sec-title"><img src="./gegeteam-logo.webp" alt="" />{u.results}</h3>
                {results.length ? <div className="bw-grid">{results.map(card)}</div> : <p className="bw-none">{u.none}</p>}
              </section>
            ) : cat === 'all' ? (
              <>
                <section className="bw-cat-section bw-top">
                  <h3 className="bw-sec-title"><img src="./gegeteam-logo.webp" alt="" />{u.top}</h3>
                  <div className="bw-grid">{PRODUCTS.filter(p => p.hot).map(card)}</div>
                </section>
                {CATS.map(c => (
                  <section className="bw-cat-section" key={c.id}>
                    <h3 className="bw-sec-title"><img src="./gegeteam-logo.webp" alt="" />{tr(c.label)}</h3>
                    <div className="bw-grid">{PRODUCTS.filter(p => p.cat === c.id).map(card)}</div>
                  </section>
                ))}
              </>
            ) : (
              <section className="bw-cat-section">
                <h3 className="bw-sec-title"><img src="./gegeteam-logo.webp" alt="" />{tr(CATS.find(c => c.id === cat)!.label)}</h3>
                <div className="bw-grid">{PRODUCTS.filter(p => p.cat === cat).map(card)}</div>
              </section>
            )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------------- Trang chi tiết dịch vụ ---------------- */
const Detail: React.FC<{ p: Product; lang: Lang; onBack: () => void }> = ({ p, lang, onBack }) => {
  const u = UI[lang];
  const tr = (x: L) => x[lang];
  const [optId, setOptId] = useState(p.options ? p.options.list[0].id : '');
  const [qty, setQty] = useState(1);
  const [leagueCode, setLeagueCode] = useState(LEAGUES[0].code);
  const [char, setChar] = useState('');
  const [goal, setGoal] = useState('');
  const [notes, setNotes] = useState('');
  const [copyNote, setCopyNote] = useState('');

  const opt = p.options?.list.find(o => o.id === optId);
  const showQty = !!p.unit;
  const maxQty = 99;
  const catLabel = tr(CATS.find(c => c.id === p.cat)!.label);
  const league = LEAGUES.find(x => x.code === leagueCode) || LEAGUES[0];

  const rows: [string, string][] = [[u.svc, tr(p.name)]];
  if (opt) rows.push([u.opt, tr(opt.label)]);
  if (showQty) rows.push([u.unit[p.unit!], String(qty)]);
  rows.push([u.league, `${league.name[lang]} · ${league.sub[lang]}`]);
  if (char.trim()) rows.push([u.char.replace(/ \(.*\)$/, ''), char.trim()]);
  if (goal.trim()) rows.push([u.goal, goal.trim()]);
  if (notes.trim()) rows.push([u.notes.replace(/ \(.*\)$/, ''), notes.trim()]);

  const summaryText = () => {
    const lines = [u.head, ...rows.map(([k, v]) => `${k}: ${v}`)];
    lines.push(`${u.total}: ${u.neg} (USDT)`);
    return lines.join('\n');
  };

  const copy = async () => {
    const text = summaryText();
    try {
      await navigator.clipboard.writeText(text);
      setCopyNote(u.copied);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy'); ta.remove();
      setCopyNote(ok ? u.copied : u.copyFail);
    }
  };

  return (
    <div className="bw-detail">
      <div className="bw-crumbs">
        <button type="button" className="bw-back" onClick={onBack}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
          <span>{u.back}</span>
        </button>
        <span className="bw-crumb-path">GeGe Team / POE 2 / <b>{catLabel}</b> / <b>{tr(p.name)}</b></span>
      </div>
      <h2 className="bw-detail-title">{tr(p.name)}</h2>

      <div className="bw-detail-grid">
        <div className="bw-dcol">
          <div className="bw-banner">
            <img className="bw-art" src={`./${p.img}`} alt="" decoding="async" ref={fadeIn} onLoad={e => e.currentTarget.classList.add('is-loaded')} />
            <div className="bw-tags">{p.bullets.map((b, i) => <span key={i}>{tr(b)}</span>)}</div>
          </div>
          <div className="bw-flex">
            <b>{p.time ? u.time + ': ' + tr(p.time) : u.flex}</b>
            <span>{u.flexD}</span>
          </div>
          <h3>{u.desc}</h3>
          <p className="bw-desc">{tr(p.desc)}</p>
          <h3>{u.gets}</h3>
          <ul className="bw-get">{p.gets.map((g, i) => <li key={i}><span className="n">{i + 1}</span><span>{tr(g)}</span></li>)}</ul>
        </div>

        <div className="bw-form">
          {p.options && (
            <div className="bw-field">
              <span className="bw-flabel">{tr(p.options.label)}</span>
              <div className="bw-checks" role="radiogroup">
                {p.options.list.map(o => (
                  <button type="button" key={o.id} role="radio" aria-checked={o.id === optId} className="bw-radio-row" onClick={() => setOptId(o.id)}>
                    <span className="bw-dot" />
                    <span className="bw-rlabel">{tr(o.label)}{o.tag && <em>{tr(o.tag)}</em>}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="bw-field">
            <label htmlFor="bw-league">{u.league}</label>
            <select id="bw-league" className="kg-select" value={leagueCode} onChange={e => setLeagueCode(e.target.value)}>
              {LEAGUES.map(lg => <option key={lg.code} value={lg.code}>{lg.name[lang]} · {lg.sub[lang]}</option>)}
            </select>
          </div>
          <div className="bw-field">
            <label htmlFor="bw-char">{u.char}</label>
            <input id="bw-char" type="text" value={char} onChange={e => setChar(e.target.value)} placeholder={u.charPh} />
          </div>
          <div className="bw-field">
            <label htmlFor="bw-goal">{u.goal}</label>
            <textarea id="bw-goal" value={goal} onChange={e => setGoal(e.target.value)} placeholder={u.goalPh} />
          </div>
          <div className="bw-field">
            <label htmlFor="bw-notes">{u.notes}</label>
            <textarea id="bw-notes" value={notes} onChange={e => setNotes(e.target.value)} placeholder={u.notesPh} />
          </div>
        </div>

        <aside className="bw-panel" aria-live="polite">
          <div className="bw-op-brand">
            <img src="./gegeteam-logo.webp" alt="" />
            <div><div className="bw-op-bname">GeGe Team · {lang === 'vi' ? 'Nhà Cáo' : 'Fox House'}</div><div className="bw-op-bsub">{u.brandSub}</div></div>
          </div>
          <h3>{u.sum}</h3>
          {showQty && (
            <>
              <p className="bw-op-label">{u.unit[p.unit!]}</p>
              <div className="bw-stepper">
                <button type="button" aria-label="-" disabled={qty <= 1} onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
                <span className="val">{qty}</span>
                <button type="button" aria-label="+" disabled={qty >= maxQty} onClick={() => setQty(q => Math.min(maxQty, q + 1))}>+</button>
              </div>
            </>
          )}
          <div className="bw-op-sum">
            <ul>{rows.map(([k, v], i) => <li key={i}><span>{k}</span><span>{v}</span></li>)}</ul>
          </div>
          <div className="bw-op-total">
            <p className="t-label">{u.total}</p>
            <p>{u.totalNeg}</p>
          </div>
          <p className="bw-op-pay">{u.pay}</p>
          <button type="button" className="bw-btn bw-btn-copy" onClick={copy}>{u.copy}</button>
          <a className="bw-btn bw-btn-primary" href={DISCORD} target="_blank" rel="noopener noreferrer">{u.discord}</a>
          <p className="bw-copy-note">{copyNote}</p>
        </aside>
      </div>
    </div>
  );
};
