import React, { useEffect, useState } from 'react';
import './booster-wow.css';
import { CURRENCIES, CurrencyId, DISCORD, LEAGUES, Lang, USDT_VND, fmtRate, fmtUsdt, fmtUsdtRate, fmtVnd, fmtVndK, rateOf, roundUsdtRate } from '../data';

/* Hướng dẫn mua / bán Divine - Mirror ở cuối trang: phiếu gọn (chọn currency, số lượng, ghi chú),
   mạng USDT cố định BSC (BEP20); gửi phiếu qua Discord để admin GeGe Team xác nhận rồi trade. */

export interface GuidePrefill { league: string; currency: CurrencyId; amount: number; n: number }

const T = {
  vi: {
    eyebrow: 'Hướng dẫn mua & bán',
    title: 'Mua bán Divine & Mirror bằng USDT',
    lede: 'Chọn Divine hoặc Mirror, nhập số lượng rồi ghi chú nếu cần — mạng USDT bắt buộc là BSC (BEP20). Xong bấm sao chép phiếu rồi gửi admin GeGe Team trên Discord; admin xác nhận và tiến hành giao dịch trade trong game.',
    form: 'Phiếu mua / bán currency',
    currency: 'Chọn Divine hoặc Mirror',
    amount: 'Số lượng',
    networkLabel: 'Mạng USDT',
    networkFixed: 'BSC (BEP20) — bắt buộc',
    notes: 'Ghi chú',
    notesPh: 'Ghi chú thêm: giờ trade, chia nhỏ số lượng, điều cần lưu ý...',
    sum: 'Tóm tắt phiếu',
    rate: 'Rate',
    receive: 'Thành tiền',
    empty: 'Nhập số lượng để xem số tiền.',
    rateLive: 'Rate hiển thị là rate hiện tại. Sau khi gửi phiếu, admin GeGe Team sẽ xác nhận và tiến hành giao dịch trade — không cần chốt rate nữa.',
    pay: 'Thanh toán 100% bằng USDT qua mạng BSC (BEP20) — mạng bắt buộc. Địa chỉ ví chỉ gửi trong Discord sau khi admin xác nhận; trang web không thu thông tin hay nhận tiền.',
    copy: 'Sao chép phiếu',
    discord: 'Gửi phiếu qua Discord',
    copied: 'Đã sao chép! Dán vào Discord để gửi admin GeGe Team.',
    copyFail: 'Không sao chép được, hãy bôi đen và sao chép thủ công.',
    head: 'GeGe Team — Phiếu mua/bán Divine / Mirror (POE 2)',
    total: 'Thành tiền',
    brandSub: 'POE 2 · Mua bán USDT (BSC/BEP20)',
    whoT: 'Dịch vụ này dành cho ai?',
    whoP: 'Dù bạn muốn bán Divine / Mirror hay cần mua thêm, team đều hỗ trợ:',
    who: [
      'Người chơi dư Divine / Mirror muốn bán lấy USDT',
      'Người cần mua Divine / Mirror để chơi tiếp',
      'Người farm currency hằng ngày cần chỗ giao dịch ổn định',
      'Người muốn thanh toán bằng USDT thay vì VNĐ',
      'Người có lượng lớn muốn chia nhiều lần trade',
      'Người muốn biết trước số tiền trước khi giao dịch',
    ],
    howT: 'Cách mua / bán',
    steps: [
      ['Điền phiếu', 'Chọn Divine hoặc Mirror, nhập số lượng rồi ghi chú nếu cần. Mạng USDT bắt buộc là BSC (BEP20).'],
      ['Nhắn Discord', 'Bấm sao chép phiếu rồi dán vào Discord gửi admin GeGe Team.'],
      ['Chờ admin xác nhận & trade', 'Chờ admin xác nhận rồi tiến hành giao dịch trade trong game — không chốt rate nữa.'],
      ['Nhận / chuyển USDT', 'Người bán nhận USDT từ admin GeGe Team; người mua chuyển USDT cho GeGe Team qua mạng BSC (BEP20).'],
    ],
    trustT: 'Vì sao chọn GeGe Team',
    trust: [
      ['Rate công khai', 'Bảng rate Divine / Mirror ở trên được cập nhật liên tục, bạn biết trước số tiền nhận hoặc cần trả.'],
      ['Admin xác nhận trước khi giao dịch', 'Gửi phiếu qua Discord, admin xác nhận và hướng dẫn trade trong game. Không cần chốt rate lại.'],
      ['Thanh toán bằng USDT', 'Một loại tiền duy nhất, mạng BSC (BEP20) bắt buộc, không lo chênh tỷ giá.'],
      ['Người thật hỗ trợ', 'Bạn trao đổi trực tiếp với admin trên Discord trước, trong và sau khi giao dịch.'],
    ],
    faqT: 'Hỏi đáp',
    faq: [
      ['Rate tính thế nào?', 'Rate là số tiền cho 1 Divine Orb hoặc 1 Mirror of Kalandra theo bảng giá phía trên. Số tiền = số lượng × rate. Admin GeGe Team sẽ xác nhận khi bạn gửi phiếu qua Discord.'],
      ['Tôi nhận / thanh toán tiền bằng gì?', 'Chỉ bằng USDT qua mạng BSC (BEP20) — mạng bắt buộc. Sau khi admin xác nhận, bạn nhận hoặc chuyển USDT theo hướng dẫn trong Discord.'],
      ['Khi nào tôi nhận được tiền?', 'Ngay sau khi admin xác nhận đã nhận đủ số Divine / Mirror (khi bạn bán) hoặc đã nhận USDT (khi bạn mua), giao dịch được hoàn tất.'],
      ['League của tôi không có trong danh sách thì sao?', 'Cứ nhắn Discord cho team — league khác vẫn giao dịch được, admin sẽ báo thông tin cho bạn.'],
      ['Giao dịch có an toàn không?', 'Chỉ trade sau khi admin GeGe Team xác nhận trên kênh Discord chính thức ở trang này. Kiểm tra cửa sổ trade trước khi Accept, không đưa mật khẩu tài khoản, và cẩn thận với người giả danh admin.'],
      ['Tôi có số lượng lớn, giao dịch một lần được không?', 'Được. Lượng lớn có thể chia thành nhiều lần trade, bạn ghi vào phần ghi chú hoặc trao đổi với admin trên Discord.'],
    ],
  },
  en: {
    eyebrow: 'Buying & selling guide',
    title: 'Buy & sell Divine / Mirror for USDT',
    lede: 'Pick Divine or Mirror, enter the amount and add a note if needed — the required USDT network is BSC (BEP20). Then copy the slip and send it to the GeGe Team admin on Discord; the admin confirms and you trade in game.',
    form: 'Buy / sell slip',
    currency: 'Choose Divine or Mirror',
    amount: 'Amount',
    networkLabel: 'USDT network',
    networkFixed: 'BSC (BEP20) — required',
    notes: 'Notes',
    notesPh: 'Anything to note: trade time, split deliveries, things to keep in mind...',
    sum: 'Slip summary',
    rate: 'Rate',
    receive: 'Total',
    empty: 'Enter an amount to see the total.',
    rateLive: 'Displayed rates are current. After you send the slip, the GeGe Team admin confirms and proceeds with the trade — no further rate negotiation needed.',
    pay: 'Paid 100% in USDT on BSC (BEP20) — the required network. Wallet addresses are only shared on Discord after confirmation; this site never collects details or takes payments.',
    copy: 'Copy slip',
    discord: 'Send slip via Discord',
    copied: 'Copied! Paste it on Discord to send to the GeGe Team admin.',
    copyFail: "Couldn't copy. Select the text manually.",
    head: 'GeGe Team — Divine / Mirror buy/sell slip (POE 2)',
    total: 'Total',
    brandSub: 'POE 2 · USDT trading (BSC/BEP20)',
    whoT: 'Who is this for?',
    whoP: 'Whether you want to sell spare Divine / Mirror or buy more, the team can help:',
    who: [
      'Players with spare Divine / Mirror who want USDT',
      'Players who need to buy Divine / Mirror to keep playing',
      'Daily farmers who need a steady trading partner',
      'Players who prefer USDT over bank transfers',
      'Players with large amounts to split into several trades',
      'Anyone who wants to know the amount up front',
    ],
    howT: 'How to buy / sell',
    steps: [
      ['Fill in the slip', 'Choose Divine or Mirror, enter the amount and add a note if needed. The required USDT network is BSC (BEP20).'],
      ['Message Discord', 'Copy the slip and paste it to the GeGe Team admin on Discord.'],
      ['Wait for admin confirmation & trade', 'Wait for the admin to confirm, then trade in game — no further rate negotiation.'],
      ['Receive / send USDT', 'Sellers receive USDT from the GeGe Team admin; buyers send USDT to GeGe Team on BSC (BEP20).'],
    ],
    trustT: 'Why GeGe Team',
    trust: [
      ['Public rates', 'The Divine / Mirror rate table above is updated constantly, so you know your total up front.'],
      ['Admin confirms before the trade', 'Send the slip on Discord, the admin confirms and guides the in-game trade. No need to negotiate the rate again.'],
      ['Paid in USDT', 'One currency, with BSC (BEP20) as the required network — no exchange-rate surprises.'],
      ['Real people', 'You talk directly with the admin on Discord before, during and after the trade.'],
    ],
    faqT: 'FAQ',
    faq: [
      ['How is the rate calculated?', 'The rate is the amount for 1 Divine Orb or 1 Mirror of Kalandra from the table above. Total = amount × rate. The GeGe Team admin confirms it when you send your slip on Discord.'],
      ['How do I receive / pay the money?', 'In USDT only on BSC (BEP20) — the required network. After the admin confirms, you receive or send USDT following the instructions on Discord.'],
      ['When is the trade completed?', 'Right after the admin confirms the full Divine / Mirror amount (when you sell) or the USDT (when you buy), the trade is completed.'],
      ['My league is not listed?', 'Message the team on Discord — we trade on other leagues too, and the admin will share the details.'],
      ['Is trading safe?', 'Only trade after the GeGe Team admin confirms on the official Discord linked here. Check the trade window before accepting, never share your password, and watch out for fake admins.'],
      ['Can I trade a large amount at once?', 'Yes. Large amounts can be split into several trades — add it to the notes or arrange it with the admin on Discord.'],
    ],
  },
};

export const CurrencyGuide: React.FC<{ lang?: Lang; prefill?: GuidePrefill }> = ({ lang = 'vi', prefill }) => {
  const u = T[lang];
  const [currency, setCurrency] = useState<CurrencyId>('divine');
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [copyNote, setCopyNote] = useState('');

  // Nút "Bán Ngay" ở máy tính phía trên chuyển loại currency / số lượng xuống phiếu này
  useEffect(() => {
    if (!prefill || !prefill.n) return;
    setCurrency(prefill.currency);
    if (prefill.amount > 0) setAmount(String(prefill.amount));
  }, [prefill?.n]);

  const league = LEAGUES[0];
  const cur = CURRENCIES.find(c => c.id === currency)!;
  const isMirror = currency === 'mirror';
  const negotiable = lang === 'vi' ? 'Thương lượng' : 'Negotiable';
  /* Tiếng Việt hiển thị giá bằng VNĐ, ngôn ngữ khác hiển thị bằng USDT */
  const useVnd = lang === 'vi';
  const rate = rateOf(league, currency);
  const m = Math.max(0, parseFloat(amount.replace(',', '.')) || 0);
  const totalUsdt = isMirror ? 0 : m * (useVnd ? rate : roundUsdtRate(rate));
  const totalVnd = Math.round(totalUsdt * USDT_VND);
  const rateText = isMirror
    ? negotiable
    : useVnd
      ? `${fmtVndK(Math.round(rate * USDT_VND))} đ (≈ ${fmtRate(rate)}) / 1 ${cur.unit[lang]}`
      : `${fmtUsdtRate(rate)} USDT / 1 ${cur.unit[lang]}`;

  const rows: [string, string][] = [
    [u.currency, cur.name[lang]],
    [u.rate, rateText],
  ];
  if (m > 0) rows.push([u.amount, `${m.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US')} ${cur.unit[lang]}`]);
  rows.push([u.networkLabel, u.networkFixed]);
  if (notes.trim()) rows.push([u.notes, notes.trim()]);

  const copy = async () => {
    const totalText = isMirror
      ? negotiable
      : m > 0
        ? useVnd
          ? `${fmtUsdt(totalUsdt)} (≈ ${fmtVnd(totalVnd, lang)})`
          : fmtUsdt(totalUsdt)
        : '—';
    const text = [u.head, ...rows.map(([k, v]) => `${k}: ${v}`), `${u.total}: ${totalText}`].join('\n');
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
            <label htmlFor="kg-amount">{u.amount}</label>
            <div className="kg-amount">
              <input id="kg-amount" type="number" min="0" step="1" inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0" />
              <span>{cur.unit[lang]}</span>
            </div>
          </div>
          <div className="bw-field">
            <span className="bw-flabel">{u.networkLabel}</span>
            <div className="kg-fixed-net">{u.networkFixed}</div>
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
            {isMirror ? (
              <p className="kg-empty">{negotiable}</p>
            ) : m > 0 ? (
              <p>{fmtUsdt(totalUsdt)}{useVnd && <small>≈ {fmtVnd(totalVnd, lang)}</small>}</p>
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
