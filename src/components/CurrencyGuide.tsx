import React, { useEffect, useState } from 'react';
import './booster-wow.css';
import { CURRENCIES, CurrencyId, DISCORD, LEAGUES, Lang, USDT_VND, fmtRate, fmtUsdt, fmtVnd, rateOf } from '../data';

/* Hướng dẫn bán Divine / Mirror ở cuối trang: phiếu bán (tự tính USDT) + khung tóm tắt gửi qua Discord,
   bên dưới là khối thông tin: dành cho ai, cách làm, vì sao chọn, hỏi đáp. Thanh toán 100% USDT. */

export interface GuidePrefill { league: string; currency: CurrencyId; amount: number; n: number }

const T = {
  vi: {
    eyebrow: 'Hướng dẫn bán currency', title: 'Bán Divine & Mirror lấy USDT',
    lede: 'Điền phiếu bên dưới: chọn Divine hoặc Mirror, league và số lượng, trang sẽ tự tính số USDT theo rate hiện tại. Xong bấm sao chép phiếu rồi nhắn cho admin trên Discord để chốt rate và trade trong game.',
    form: 'Phiếu bán currency', currency: 'Loại muốn bán', league: 'League', amount: 'Số lượng muốn bán',
    network: 'Nhận USDT qua mạng', char: 'Tên nhân vật trong game', charPh: 'Nhân vật sẽ trade với team',
    contact: 'Discord của bạn', contactPh: 'Tên Discord để admin liên hệ lại', notes: 'Ghi chú (không bắt buộc)', notesPh: 'Giờ có thể trade, chia nhiều lần, điều cần lưu ý...',
    sum: 'Tóm tắt phiếu bán', rate: 'Rate thu mua', receive: 'Bạn nhận được', empty: 'Nhập số lượng để xem số USDT.',
    rateLive: 'Rate thay đổi theo thị trường và được admin xác nhận lại trên Discord trước khi trade.',
    pay: 'Thanh toán 100% bằng USDT. Địa chỉ ví chỉ gửi trong Discord sau khi chốt; trang web không thu thông tin hay nhận tiền.',
    copy: 'Sao chép phiếu bán', discord: 'Nhắn Discord để bán', copied: 'Đã sao chép! Dán vào Discord để gửi admin.', copyFail: 'Không sao chép được, hãy bôi đen và sao chép thủ công.',
    head: 'GeGe Team — phiếu bán Divine / Mirror (POE 2)', total: 'Số USDT', brandSub: 'POE 2 · Thu mua currency',
    whoT: 'Dịch vụ này dành cho ai?', whoP: 'Dù bạn farm currency mỗi ngày hay chỉ dư một ít, team đều thu mua:',
    who: ['Người chơi dư Divine / Mirror muốn đổi ra USDT', 'Người farm currency hằng ngày cần chỗ thu mua ổn định', 'Người chơi ở league mùa, Standard và Hardcore', 'Người muốn nhận tiền bằng USDT thay vì VNĐ', 'Người có lượng lớn muốn chia nhiều lần trade', 'Người muốn biết trước số tiền trước khi trade'],
    howT: 'Cách bán currency',
    steps: [['Điền phiếu', 'Chọn Divine hoặc Mirror, league, số lượng và mạng USDT ở phiếu phía trên.'], ['Nhắn Discord', 'Bấm sao chép phiếu rồi dán vào Discord gửi admin GeGe Team.'], ['Chốt rate & trade', 'Admin xác nhận rate hiện tại và mời nhân vật của bạn trade trong game.'], ['Nhận USDT', 'Trade xong team chuyển USDT đúng số đã chốt qua TRC20 / BEP20.']],
    trustT: 'Vì sao chọn GeGe Team',
    trust: [['Rate công khai', 'Bảng rate Divine / Mirror theo league ở trên được cập nhật liên tục, bạn biết trước mình nhận bao nhiêu.'], ['Chốt rõ trước khi trade', 'Rate, số lượng và số USDT được xác nhận trên Discord trước khi trade. Không làm kiểu đoán chừng.'], ['Thanh toán bằng USDT', 'Một loại tiền duy nhất, không lo chênh tỷ giá. Nhận qua TRC20 hoặc BEP20, tùy bạn chọn.'], ['Người thật hỗ trợ', 'Bạn trao đổi trực tiếp với admin trên Discord trước, trong và sau khi trade.']],
    faqT: 'Hỏi đáp',
    faq: [
      ['Rate thu mua tính thế nào?', 'Rate là số USDT trả cho 1 Divine Orb hoặc 1 Mirror of Kalandra, theo từng league. Số USDT = số lượng × rate. Rate thay đổi theo thị trường và được xác nhận lại khi bạn nhắn Discord.'],
      ['Tôi nhận tiền bằng gì?', 'Chỉ bằng USDT (TRC20 hoặc BEP20). Sau khi chốt rate, bạn gửi địa chỉ ví cho admin trong Discord. Trang web không nhận tiền hay thông tin ví.'],
      ['Khi nào tôi nhận được tiền?', 'Ngay sau khi team xác nhận đã nhận đủ số Divine / Mirror như phiếu đã chốt, USDT được chuyển theo mạng bạn chọn.'],
      ['League của tôi không có trong danh sách thì sao?', 'Cứ nhắn Discord cho team — league khác vẫn thu mua được, admin sẽ báo rate riêng cho bạn.'],
      ['Bán currency có an toàn không?', 'Chỉ trade sau khi admin đã xác nhận rate trên kênh chính thức ở trang này. Kiểm tra cửa sổ trade trước khi Accept, không đưa mật khẩu tài khoản, và cẩn thận với người giả danh admin.'],
      ['Tôi có số lượng lớn, bán một lần được không?', 'Được. Lượng lớn có thể chia thành nhiều lần trade, bạn ghi vào phần ghi chú hoặc trao đổi với admin trên Discord.'],
    ],
  },
  en: {
    eyebrow: 'Currency selling guide', title: 'Sell Divine & Mirror for USDT',
    lede: 'Fill in the slip below: pick Divine or Mirror, your league and the amount, and the page works out the USDT at the current rate. Then copy the slip and message the admin on Discord to confirm the rate and trade in game.',
    form: 'Sell slip', currency: 'Currency to sell', league: 'League', amount: 'Amount to sell',
    network: 'Receive USDT via', char: 'In-game character name', charPh: 'The character trading with the team',
    contact: 'Your Discord', contactPh: 'Discord name so the admin can reach you', notes: 'Notes (optional)', notesPh: 'When you can trade, split deliveries, anything to note...',
    sum: 'Slip summary', rate: 'Buying rate', receive: "You'll receive", empty: 'Enter an amount to see the USDT.',
    rateLive: 'Rates move with the market and are confirmed again by the admin on Discord before the trade.',
    pay: 'Paid 100% in USDT. Wallet addresses are only shared on Discord after confirmation; this site never collects details or takes payments.',
    copy: 'Copy sell slip', discord: 'Message Discord to sell', copied: 'Copied! Paste it into Discord to send to the admin.', copyFail: "Couldn't copy. Select the text manually.",
    head: 'GeGe Team — Divine / Mirror sell slip (POE 2)', total: 'USDT', brandSub: 'POE 2 · Currency buying',
    whoT: 'Who is this for?', whoP: 'Whether you farm currency every day or just have some spare, the team buys it:',
    who: ['Players with spare Divine / Mirror who want USDT', 'Daily farmers who need a steady buyer', 'Players on the current league, Standard and Hardcore', 'Players who prefer USDT over bank transfers', 'Players with large amounts to split into several trades', 'Anyone who wants to know the payout up front'],
    howT: 'How it works',
    steps: [['Fill in the slip', 'Pick Divine or Mirror, league, amount and USDT network in the slip above.'], ['Message Discord', 'Copy the slip and paste it to the GeGe Team admin on Discord.'], ['Confirm & trade', 'The admin confirms the current rate and invites your character to trade in game.'], ['Get USDT', 'After the trade you receive the agreed USDT via TRC20 / BEP20.']],
    trustT: 'Why GeGe Team',
    trust: [['Public rates', 'The per-league Divine / Mirror rate table above is updated constantly, so you know your payout up front.'], ['Clear numbers first', 'Rate, amount and USDT are confirmed on Discord before any trade. No guesswork.'], ['Paid in USDT', 'One currency, no exchange-rate surprises. Receive via TRC20 or BEP20 — your choice.'], ['Real people', 'You talk directly with the admin on Discord before, during and after the trade.']],
    faqT: 'FAQ',
    faq: [
      ['How is the rate calculated?', 'The rate is the USDT we pay per Divine Orb or per Mirror of Kalandra, per league. USDT = amount × rate. Rates follow the market and are confirmed again when you message Discord.'],
      ['How do I get paid?', 'In USDT only (TRC20 or BEP20). After the rate is confirmed, send your wallet address to the admin on Discord. The site never takes payments or wallet details.'],
      ['When do I get paid?', 'Right after the team confirms it received the full Divine / Mirror amount on your slip, the USDT is sent on the network you chose.'],
      ['My league is not listed?', 'Message the team on Discord — we buy on other leagues too, and the admin will quote you a rate.'],
      ['Is it safe?', 'Only trade after the admin confirms the rate on the official channel linked here. Check the trade window before accepting, never share your password, and watch out for fake admins.'],
      ['Can I sell a large amount at once?', 'Yes. Large amounts can be split into several trades — add it to the notes or arrange it with the admin on Discord.'],
    ],
  },
};

export const CurrencyGuide: React.FC<{ lang?: Lang; prefill?: GuidePrefill }> = ({ lang = 'vi', prefill }) => {
  const u = T[lang];
  const [currency, setCurrency] = useState<CurrencyId>('divine');
  const [leagueCode, setLeagueCode] = useState(LEAGUES[0].code);
  const [amount, setAmount] = useState('');
  const [network, setNetwork] = useState<'TRC20' | 'BEP20'>('TRC20');
  const [char, setChar] = useState('');
  const [contact, setContact] = useState('');
  const [notes, setNotes] = useState('');
  const [copyNote, setCopyNote] = useState('');

  // Nút "Bán Ngay" ở máy tính phía trên chuyển league / loại currency / số lượng xuống phiếu này
  useEffect(() => {
    if (!prefill || !prefill.n) return;
    if (LEAGUES.some(r => r.code === prefill.league)) setLeagueCode(prefill.league);
    setCurrency(prefill.currency);
    if (prefill.amount > 0) setAmount(String(prefill.amount));
  }, [prefill?.n]);

  const league = LEAGUES.find(r => r.code === leagueCode) || LEAGUES[0];
  const cur = CURRENCIES.find(c => c.id === currency)!;
  const rate = rateOf(league, currency);
  const m = Math.max(0, parseFloat(amount.replace(',', '.')) || 0);
  const totalUsdt = m * rate;
  const totalVnd = Math.round(totalUsdt * USDT_VND);

  const rows: [string, string][] = [
    [u.currency, cur.name[lang]],
    [u.league, `${league.name[lang]} · ${league.sub[lang]}`],
    [u.rate, `${fmtRate(rate)} / 1 ${cur.unit[lang]}`],
  ];
  if (m > 0) rows.push([u.amount, `${m.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US')} ${cur.unit[lang]}`]);
  rows.push([u.network, `USDT (${network})`]);
  if (char.trim()) rows.push([u.char, char.trim()]);
  if (contact.trim()) rows.push([u.contact, contact.trim()]);
  if (notes.trim()) rows.push([u.notes.replace(/ \(.*\)$/, ''), notes.trim()]);

  const copy = async () => {
    const text = [u.head, ...rows.map(([k, v]) => `${k}: ${v}`), `${u.total}: ${m > 0 ? `${fmtUsdt(totalUsdt)} (≈ ${fmtVnd(totalVnd, lang)})` : '—'}`].join('\n');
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
    <div className="bw kg">
      <div className="bw-hero kg-hero">
        <img className="bw-hero-fox" src="./gegeteam-logo.webp" alt="" />
        <p className="bw-eyebrow">{u.eyebrow}</p>
        <h2>{u.title}</h2>
        <p className="bw-lede">{u.lede}</p>
      </div>

      <div className="kg-grid">
        <div className="bw-form">
          <h3 className="kg-form-title">{u.form}</h3>
          <div className="bw-field">
            <span className="bw-flabel">{u.currency}</span>
            <div className="kg-seg kg-cur">
              {CURRENCIES.map(c => (
                <button type="button" key={c.id} aria-pressed={currency === c.id} onClick={() => setCurrency(c.id)}>
                  <img src={c.icon} alt="" /> {c.name[lang]}
                </button>
              ))}
            </div>
          </div>
          <div className="bw-field">
            <label htmlFor="kg-league">{u.league}</label>
            <select id="kg-league" className="kg-select" value={leagueCode} onChange={e => setLeagueCode(e.target.value)}>
              {LEAGUES.map(r => <option key={r.code} value={r.code}>{r.name[lang]} · {r.sub[lang]}</option>)}
            </select>
          </div>
          <div className="bw-field">
            <label htmlFor="kg-amount">{u.amount}</label>
            <div className="kg-amount">
              <input id="kg-amount" type="number" min="0" step="1" inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0" />
              <span>{cur.unit[lang]}</span>
            </div>
          </div>
          <div className="bw-field">
            <span className="bw-flabel">{u.network}</span>
            <div className="kg-seg">
              {(['TRC20', 'BEP20'] as const).map(nw => <button type="button" key={nw} aria-pressed={network === nw} onClick={() => setNetwork(nw)}>{nw}</button>)}
            </div>
          </div>
          <div className="kg-two">
            <div className="bw-field">
              <label htmlFor="kg-char">{u.char}</label>
              <input id="kg-char" type="text" value={char} onChange={e => setChar(e.target.value)} placeholder={u.charPh} />
            </div>
            <div className="bw-field">
              <label htmlFor="kg-contact">{u.contact}</label>
              <input id="kg-contact" type="text" value={contact} onChange={e => setContact(e.target.value)} placeholder={u.contactPh} />
            </div>
          </div>
          <div className="bw-field">
            <label htmlFor="kg-notes">{u.notes}</label>
            <textarea id="kg-notes" value={notes} onChange={e => setNotes(e.target.value)} placeholder={u.notesPh} />
          </div>
        </div>

        <aside className="bw-panel" aria-live="polite">
          <div className="bw-op-brand">
            <img src="./gegeteam-logo.webp" alt="" />
            <div><div className="bw-op-bname">GeGe Team · {lang === 'vi' ? 'Nhà Cáo' : 'Fox House'}</div><div className="bw-op-bsub">{u.brandSub}</div></div>
          </div>
          <h3>{u.sum}</h3>
          <div className="bw-op-sum"><ul>{rows.map(([k, v], i) => <li key={i}><span>{k}</span><span>{v}</span></li>)}</ul></div>
          <div className="bw-op-total">
            <p className="t-label">{u.receive}</p>
            {m > 0 ? (
              <p>{fmtUsdt(totalUsdt)}<small>≈ {fmtVnd(totalVnd, lang)}</small></p>
            ) : (
              <p className="kg-empty">{u.empty}</p>
            )}
          </div>
          <p className="bw-op-pay">{u.rateLive} {u.pay}</p>
          <button type="button" className="bw-btn bw-btn-copy" onClick={copy}>{u.copy}</button>
          <a className="bw-btn bw-btn-primary" href={DISCORD} target="_blank" rel="noopener noreferrer">{u.discord}</a>
          <p className="bw-copy-note">{copyNote}</p>
        </aside>
      </div>

      <div className="kg-info">
        <section>
          <h3>{u.whoT}</h3>
          <p>{u.whoP}</p>
          <ul className="kg-dots">{u.who.map((w, i) => <li key={i}>{w}</li>)}</ul>
        </section>
        <section>
          <h3>{u.howT}</h3>
          <ol className="kg-steps">{u.steps.map(([h, p], i) => <li key={i}><h4>{h}</h4><p>{p}</p></li>)}</ol>
        </section>
        <section>
          <h3>{u.trustT}</h3>
          <ul className="kg-trust">{u.trust.map(([h, p], i) => <li key={i}><h4>{h}</h4><p>{p}</p></li>)}</ul>
        </section>
        <section className="kg-faq">
          <h3>{u.faqT}</h3>
          {u.faq.map(([q, a], i) => <details key={i}><summary>{q}</summary><p>{a}</p></details>)}
        </section>
      </div>
    </div>
  );
};
