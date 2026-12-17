import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Gamepad2,
  Menu,
  RefreshCw,
  X,
} from 'lucide-react';
import { Language, TRANSLATIONS } from './translations';
import { BoosterSection } from './components/BoosterSection';
import { EmberField } from './components/PoeDecor';
import { AskFloat } from './components/AskFloat';
import { CurrencyGuide, GuidePrefill } from './components/CurrencyGuide';
import { InfoSections } from './components/InfoSections';
import { CURRENCIES, CurrencyId, DISCORD, LEAGUES, USDT_VND, buyRateOf, fmtRate, fmtUsdt, fmtUsdtRate, fmtVnd, fmtVndK, rateOf, roundUsdtRate } from './data';

const FlagVN = () => (
  <svg viewBox="0 0 24 16" width="20" height="14" aria-hidden="true">
    <rect width="24" height="16" rx="2" fill="#da251d" />
    <path d="M12 3.1l1.4 4.2h4.4l-3.6 2.6 1.4 4.2L12 11.5l-3.6 2.6 1.4-4.2L6.2 7.3h4.4z" fill="#ffcd00" />
  </svg>
);

const FlagUK = () => (
  <svg viewBox="0 0 24 16" width="20" height="14" aria-hidden="true">
    <rect width="24" height="16" rx="2" fill="#012169" />
    <path d="M0 0l24 16M24 0L0 16" stroke="#ffffff" strokeWidth="3.2" />
    <path d="M0 0l24 16M24 0L0 16" stroke="#c8102e" strokeWidth="1.6" />
    <path d="M12 0v16M0 8h24" stroke="#ffffff" strokeWidth="5" />
    <path d="M12 0v16M0 8h24" stroke="#c8102e" strokeWidth="3" />
  </svg>
);

function App() {
  const [lang, setLang] = useState<Language>('vi');
  const t = TRANSLATIONS[lang];

  const [activeLeague, setActiveLeague] = useState(LEAGUES[0].code);
  const [mobileMenu, setMobileMenu] = useState(false);

  // Thanh sáng dưới menu: đổi trực tiếp transform, không render lại cả trang khi rê chuột
  const [activeNav, setActiveNav] = useState('home');
  const navRef = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLSpanElement>(null);

  const moveGlow = (el: HTMLElement | null | undefined) => {
    if (!el || !glowRef.current) return;
    glowRef.current.style.opacity = '1';
    glowRef.current.style.transform = `translateX(${el.offsetLeft}px) scaleX(${el.offsetWidth / 100})`;
  };
  const activeNavLink = () => navRef.current?.querySelector<HTMLAnchorElement>(`a[data-nav="${activeNav}"]`);

  useEffect(() => {
    const update = () => moveGlow(navRef.current?.querySelector<HTMLAnchorElement>(`a[data-nav="${activeNav}"]`));
    update();
    document.fonts?.ready.then(update);
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [activeNav, lang]);

  const handleNavHover = (e: React.MouseEvent<HTMLAnchorElement>) => moveGlow(e.currentTarget);
  const handleNavLeave = () => moveGlow(activeNavLink());

  // Chữ ở đầu trang và tiêu đề tab đổi theo ngôn ngữ
  const homeLabel = lang === 'vi' ? 'Về trang chủ GeGe Team' : 'Back to the GeGe Team home page';
  useEffect(() => {
    document.title = lang === 'vi'
      ? 'GeGe Team — POE 2 | Thu mua Divine & Mirror, Boosting'
      : 'GeGe Team — POE 2 | Buy & Sell Divine & Mirror, Boosting';
  }, [lang]);

  // Máy tính USDT nhanh
  const [calcLeague, setCalcLeague] = useState(LEAGUES[0].code);
  const [calcCurrency, setCalcCurrency] = useState<CurrencyId>('divine');
  const [calcAmount, setCalcAmount] = useState<number | string>(0);

  // Bảng tính chỉ hiện khi người dùng bấm BÁN hoặc MUA ở 1 currency
  const [trade, setTrade] = useState<{ cur: CurrencyId; mode: 'sell' | 'buy' } | null>(null);

  /* Tiếng Việt hiển thị giá bằng VNĐ, ngôn ngữ khác hiển thị bằng USDT */
  const useVnd = lang === 'vi';
  const numLocale = useVnd ? 'vi-VN' : 'en-US';
  // Giá in trên nút BÁN / MUA theo ngôn ngữ đang chọn
  const rateText = (vnd: number, usdt: number, withUnit = false) =>
    useVnd ? fmtVndK(vnd) : fmtUsdtRate(usdt) + (withUnit ? ' USDT' : '');
  const league = LEAGUES.find((x) => x.code === activeLeague) || LEAGUES[0];
  const calcLeagueData = LEAGUES.find((x) => x.code === calcLeague) || LEAGUES[0];
  const isBuyMode = trade?.mode === 'buy';
  const isDivineActive = trade?.cur === 'divine';
  const calcRate = isBuyMode ? buyRateOf(calcLeagueData, calcCurrency) : rateOf(calcLeagueData, calcCurrency);
  const calcUnit = CURRENCIES.find((c) => c.id === calcCurrency)!.unit[lang];

  const divineCur = CURRENCIES.find((c) => c.id === 'divine')!;
  const mirrorCur = CURRENCIES.find((c) => c.id === 'mirror')!;
  const divineSellRate = rateOf(league, 'divine');
  const divineBuyRate = buyRateOf(league, 'divine');
  const divineSellVnd = Math.round(divineSellRate * USDT_VND);
  const divineBuyVnd = Math.round(divineBuyRate * USDT_VND);

  const numericCalcAmount = typeof calcAmount === 'number' ? calcAmount : (parseFloat(calcAmount) || 0);
  const calcTotalUsdt = numericCalcAmount * (useVnd ? calcRate : roundUsdtRate(calcRate));
  const calcTotalVnd = Math.round(calcTotalUsdt * USDT_VND);

  const [guidePrefill, setGuidePrefill] = useState<GuidePrefill>({ league: LEAGUES[0].code, currency: 'divine', amount: 0, n: 0 });

  // Bấm BÁN / MUA Divine → mở bảng tính ngay dưới khối Divine (bấm lại cùng nút thì thu gọn)
  const openTrade = (mode: 'sell' | 'buy') => {
    setCalcLeague(activeLeague);
    setCalcCurrency('divine');
    setTrade((prev) => (prev?.cur === 'divine' && prev.mode === mode ? null : { cur: 'divine', mode }));
  };

  // Chọn BÁN / MUA bên trong phần sổ xuống
  const setTradeMode = (cur: CurrencyId, mode: 'sell' | 'buy') => {
    setCalcLeague(activeLeague);
    setCalcCurrency(cur);
    setTrade({ cur, mode });
    setSlipNote('');
  };

  const [slipNote, setSlipNote] = useState('');

  const copySlipText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    }
  };

  const buildTradeSlip = (mode: 'sell' | 'buy') => {
    const rateUsdt = mode === 'sell' ? divineSellRate : divineBuyRate;
    const rateVnd = mode === 'sell' ? divineSellVnd : divineBuyVnd;
    const totalUsdt = numericCalcAmount * rateUsdt;
    const totalVnd = Math.round(totalUsdt * USDT_VND);
    if (lang === 'vi') {
      return [
        `GeGe Team — Phiếu ${mode === 'sell' ? 'bán' : 'mua'} Divine Orb (POE 2)`,
        `League: ${league.name.vi} · ${league.sub.vi}`,
        `Số lượng: ${numericCalcAmount.toLocaleString('vi-VN')} Divine`,
        `Rate ${mode === 'sell' ? 'bán' : 'mua'}: ${fmtVndK(rateVnd)} đ / 1 Divine (≈ ${fmtRate(rateUsdt)})`,
        `Mạng USDT: BSC (BEP20) — bắt buộc`,
        `Thành tiền: ${fmtVnd(totalVnd, 'vi')} (≈ ${fmtUsdt(totalUsdt)})`,
      ].join('\n');
    }
    return [
      `GeGe Team — Divine Orb ${mode === 'sell' ? 'sell' : 'buy'} slip (POE 2)`,
      `League: ${league.name.en} · ${league.sub.en}`,
      `Amount: ${numericCalcAmount.toLocaleString('en-US')} Divine`,
      `Rate: ${fmtUsdtRate(rateUsdt)} USDT / 1 Divine`,
      `USDT network: BSC (BEP20) — required`,
      `Total: ${fmtUsdt(numericCalcAmount * roundUsdtRate(rateUsdt))}`,
    ].join('\n');
  };

  // Bấm BÁN NGAY / Mua qua Discord: sao chép phiếu (số lượng + rate + tiền) rồi mở Discord GeGe Team để gửi
  const handleTradeNow = (e: React.MouseEvent<HTMLAnchorElement>, mode: 'sell' | 'buy') => {
    if (numericCalcAmount <= 0) {
      e.preventDefault();
      setSlipNote(lang === 'vi' ? 'Nhập số lượng Divine trước khi gửi phiếu.' : 'Enter a Divine amount before sending the slip.');
      return;
    }
    const text = buildTradeSlip(mode);
    void copySlipText(text).then((ok) => {
      setSlipNote(
        ok
          ? lang === 'vi'
            ? 'Đã sao chép phiếu! Dán vào Discord để gửi GeGe Team.'
            : 'Slip copied! Paste it into Discord to send to GeGe Team.'
          : lang === 'vi'
            ? 'Không sao chép được tự động — hãy chép phiếu thủ công trong Discord.'
            : 'Could not copy automatically — paste the slip manually in Discord.'
      );
    });
  };

  return (
    <div className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <EmberField />
      <header className="site-header">
        <a className="brand" href="../../" title={homeLabel} aria-label={homeLabel}>
          <img src="./gegeteam-logo.webp" alt="GeGe Team Logo" className="brand-logo-img" />
          <span className="brand-text-wrap">
            <strong>GEGE</strong>
            <small>TEAM</small>
          </span>
        </a>
        <nav
          ref={navRef}
          className={`main-nav ${mobileMenu ? 'is-open' : ''}`}
          onMouseLeave={handleNavLeave}
        >
          <a
            data-nav="home"
            className={activeNav === 'home' ? 'active' : ''}
            href="#sec-landing"
            onMouseEnter={handleNavHover}
            onClick={() => {
              setActiveNav('home');
              setMobileMenu(false);
            }}
          >
            {t.nav.home}
          </a>
          <a
            data-nav="pricing"
            className={activeNav === 'pricing' ? 'active' : ''}
            href="#pricing"
            onMouseEnter={handleNavHover}
            onClick={(e) => {
              e.preventDefault();
              setActiveNav('pricing');
              setMobileMenu(false);
              document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            {t.nav.pricing}
          </a>
          <a
            data-nav="boost"
            className={activeNav === 'boost' ? 'active' : ''}
            href="#boost"
            onMouseEnter={handleNavHover}
            onClick={(e) => {
              e.preventDefault();
              setActiveNav('boost');
              setMobileMenu(false);
              document.getElementById('boost')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            {t.nav.consign}
          </a>
          <a
            data-nav="support"
            className={activeNav === 'support' ? 'active' : ''}
            href={DISCORD}
            target="_blank"
            rel="noopener noreferrer"
            onMouseEnter={handleNavHover}
            onClick={() => {
              setActiveNav('support');
              setMobileMenu(false);
            }}
          >
            {t.nav.support}
          </a>

          {/* Thanh ngang phát sáng di chuyển trượt theo con chuột */}
          <span ref={glowRef} className="nav-gliding-glow-bar" />
        </nav>
        <div className="header-actions">
          <button
            type="button"
            className="lang-toggle-btn"
            onClick={() => setLang(lang === 'vi' ? 'en' : 'vi')}
            title={lang === 'vi' ? 'Chuyển sang Tiếng Anh (English)' : 'Switch to Vietnamese'}
          >
            <span className="lang-toggle-inner">
              <span className="lang-flag">{lang === 'vi' ? <FlagVN /> : <FlagUK />}</span>
              <span>{lang === 'vi' ? 'VN' : 'EN'}</span>
            </span>
          </button>
          <button
            className="menu-toggle"
            aria-label={lang === 'vi' ? 'Mở menu' : 'Open menu'}
            onClick={() => setMobileMenu(!mobileMenu)}
          >
            {mobileMenu ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      <main id="sec-landing">
        <section className="hero-section">
          {/* Nền dark fantasy: gương Mirror of Kalandra giữa kho báu divine */}
          <div className="hero-backdrop" aria-hidden="true">
            <img src="./hero-poe2.webp" alt="" />
          </div>
          <div className="hero-copy">
            <div className="poe2-brand-row">
              <div className="poe2-logo" role="img" aria-label="POE 2">
                POE <b>2</b>
              </div>
              <span className="poe2-season">{league.name[lang]}</span>
            </div>
            <div className="eyebrow eyebrow-orange">{t.hero.eyebrow}</div>
            <h1>
              {t.hero.title1}
              <br />
              <em>{t.hero.title2}</em>
            </h1>
            <p>{t.hero.desc}</p>
            <div className="hero-actions">
              <a
                href="#pricing"
                className="primary-button"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                {t.hero.cta} <ArrowRight size={17} />
              </a>
            </div>
          </div>
        </section>

        <section className="pricing-section" id="pricing">
          <div className="section-heading">
            <div>
              <div className="eyebrow eyebrow-orange">{t.pricing.eyebrow}</div>
              <h2>
                {t.pricing.title} <em>{t.pricing.titleEm}</em>
              </h2>
            </div>
          </div>

          <div className="market-panel price-clean">
            <div className="market-toolbar">
              <div className="game-select-wrap">
                <div className="game-select-toggle static">
                  <Gamepad2 size={18} />
                  <span>
                    <small>{t.pricing.viewingGame}</small>
                    <b>POE 2</b>
                  </span>
                </div>
              </div>
              <button
                className="refresh-button"
                onClick={() => {
                  alert(t.pricing.refreshAlert);
                }}
              >
                <RefreshCw size={15} /> {t.pricing.refresh}
              </button>
            </div>

            {/* Divine Orb nổi bật: rate Việt + 2 nút BÁN / MUA; Mirror để thương lượng */}
            <div className="price-list">
              <div className={`price-item divine-spot ${isDivineActive ? 'is-open' : ''}`}>
                <div className="divine-spot-body">
                  <div className="divine-spot-top">
                    <div className="divine-id">
                      <img src={divineCur.icon} alt="" className="pr-icon" />
                      <div className="divine-id-text">
                        <b>{divineCur.name[lang]}</b>
                        <small>
                          {lang === 'vi' ? 'Chọn BÁN hoặc MUA để tính tiền' : 'Choose SELL or BUY to calculate'}
                        </small>
                      </div>
                    </div>
                  </div>

                  <div className="divine-actions">
                    <button
                      type="button"
                      className={`divine-act divine-act-sell ${isDivineActive && !isBuyMode ? 'is-on' : ''}`}
                      onClick={() => openTrade('sell')}
                      aria-expanded={isDivineActive && !isBuyMode}
                    >
                      <span className="divine-act-rate">
                        {rateText(divineSellVnd, divineSellRate)}<span>{useVnd ? 'đ / Divine' : 'USDT / Divine'}</span>
                      </span>
                      <span className="divine-act-label">
                        {lang === 'vi' ? 'BÁN DIVINE' : 'SELL DIVINE'}
                      </span>
                    </button>
                    <button
                      type="button"
                      className={`divine-act divine-act-buy ${isDivineActive && isBuyMode ? 'is-on' : ''}`}
                      onClick={() => openTrade('buy')}
                      aria-expanded={isDivineActive && isBuyMode}
                    >
                      <span className="divine-act-rate">
                        {rateText(divineBuyVnd, divineBuyRate)}<span>{useVnd ? 'đ / Divine' : 'USDT / Divine'}</span>
                      </span>
                      <span className="divine-act-label">
                        {lang === 'vi' ? 'MUA DIVINE' : 'BUY DIVINE'}
                      </span>
                    </button>
                  </div>
                </div>

                {isDivineActive && (
                  <div
                    className={`price-drawer ${isBuyMode ? 'is-buy' : 'is-sell'}`}
                    id="calc-widget"
                  >
                    <div className="pd-top">
                      <div className="calc2-modes">
                        <button
                          type="button"
                          className={`calc2-mode ${!isBuyMode ? 'active' : ''}`}
                          onClick={() => setTradeMode('divine', 'sell')}
                        >
                          {t.pricing.modeSell} · {rateText(divineSellVnd, divineSellRate, true)}
                        </button>
                        <button
                          type="button"
                          className={`calc2-mode ${isBuyMode ? 'active' : ''}`}
                          onClick={() => setTradeMode('divine', 'buy')}
                        >
                          {t.pricing.modeBuy} · {rateText(divineBuyVnd, divineBuyRate, true)}
                        </button>
                      </div>
                    </div>

                    <div className="pd-grid">
                      <div className="calc2-step">
                        <div className="calc2-step-label">
                          <em>1</em> {isBuyMode ? t.calculator.stepAmountBuy : t.calculator.stepAmount}
                        </div>
                        <div className="calc2-amount">
                          <input
                            type="number"
                            min="0"
                            step="1"
                            inputMode="decimal"
                            placeholder={t.calculator.amountPlaceholder}
                            value={calcAmount}
                            onFocus={(e) => e.target.select()}
                            onChange={(e) => {
                              const val = e.target.value;
                              setSlipNote('');
                              if (val === '') {
                                setCalcAmount('');
                              } else {
                                const parsed = parseFloat(val);
                                setCalcAmount(isNaN(parsed) ? '' : Math.max(0, parsed));
                              }
                            }}
                          />
                          <span className="calc2-amount-unit">{calcUnit}</span>
                        </div>
                        <div className="calc2-quick">
                          {[50, 100, 500, 1000, 5000].map((n) => (
                            <button key={n} type="button" onClick={() => setCalcAmount(n)}>
                              {n.toLocaleString(numLocale)}
                            </button>
                          ))}
                          <button type="button" className="calc2-clear" onClick={() => setCalcAmount(0)}>
                            {t.calculator.clear}
                          </button>
                        </div>
                        <div className="calc2-eq">
                          {numericCalcAmount.toLocaleString(numLocale)} {calcUnit} ×{' '}
                          {useVnd
                            ? `${fmtVndK(isBuyMode ? divineBuyVnd : divineSellVnd)} đ`
                            : `${fmtUsdtRate(isBuyMode ? divineBuyRate : divineSellRate)} USDT`}
                        </div>
                      </div>

                      <div className="calc2-result">
                        <div className="calc2-result-label">
                          <em>2</em> {isBuyMode ? t.calculator.stepPay : t.calculator.stepResult}
                        </div>
                        <div className="calc2-result-usdt">
                          {calcTotalUsdt.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          <span> USDT</span>
                        </div>
                        {useVnd && (
                          <div className="calc2-result-vnd">≈ {calcTotalVnd.toLocaleString('vi-VN')} đ</div>
                        )}
                        <a
                          href={DISCORD}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="calc2-sell"
                          onClick={(e) => handleTradeNow(e, isBuyMode ? 'buy' : 'sell')}
                        >
                          {isBuyMode ? t.calculator.buyNow : t.calculator.sellNow} <ArrowRight size={16} />
                        </a>
                        <p className="calc2-slip-note" aria-live="polite">{slipNote}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="price-item">
                <div className="price-row price-row-static">
                  <img src={mirrorCur.icon} alt="" className="pr-icon" />
                  <div className="pr-name">
                    <b>{mirrorCur.name[lang]}</b>
                  </div>
                  <span className="pr-negotiable">
                    {lang === 'vi' ? 'Thương lượng' : 'Negotiable'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="support-section unified-booster-section" id="boost">
          <BoosterSection lang={lang} />
        </section>

        <section className="support-section unified-booster-section kinah-guide-section" id="currency-guide">
          <CurrencyGuide lang={lang} prefill={guidePrefill} />
        </section>

        <InfoSections lang={lang} />

        <section className="community-section" id="support">
          <div className="section-heading" style={{ marginBottom: '22px' }}>
            <div>
              <div className="eyebrow eyebrow-orange">{t.community.eyebrow}</div>
              <h2>{t.community.title} <em>{t.community.titleEm}</em></h2>
              <p>{t.community.desc}</p>
            </div>
            <a
              href="https://gegeteam.xyz"
              target="_blank"
              rel="noopener noreferrer"
              className="hub-link-badge"
            >
              {t.community.hubLink} <ArrowRight size={15} />
            </a>
          </div>

          <div className="community-grid">
            {/* 1. Discord (kênh chính) */}
            <a
              href={DISCORD}
              target="_blank"
              rel="noopener noreferrer"
              className="comm-channel-card comm-card-discord"
            >
              <div className="ccc-hover-backdrop">
                <img src="./logo-discord.svg" alt="Discord" className="ccc-full-logo" />
                <div className="ccc-backdrop-overlay" />
              </div>
              <div className="ccc-main-content">
                <div className="ccc-icon-wrap discord-bg">
                  <img src="./logo-discord.svg" alt="Discord" className="ccc-badge-logo" />
                </div>
                <div className="ccc-content">
                  <b>{t.community.discord}</b>
                  <small>{t.community.discordSub}</small>
                </div>
                <span className="ccc-action-tag">{t.community.connect}</span>
              </div>
            </a>
            {/* 2. Fanpage Facebook */}
            <a
              href="https://www.facebook.com/GegeTeam.net/"
              target="_blank"
              rel="noopener noreferrer"
              className="comm-channel-card comm-card-fb"
            >
              <div className="ccc-hover-backdrop">
                <img src="./logo-facebook.svg" alt="Facebook" className="ccc-full-logo" />
                <div className="ccc-backdrop-overlay" />
              </div>
              <div className="ccc-main-content">
                <div className="ccc-icon-wrap fb-bg">
                  <img src="./logo-facebook.svg" alt="Facebook" className="ccc-badge-logo" />
                </div>
                <div className="ccc-content">
                  <b>{t.community.fbPage}</b>
                  <small>{t.community.fbPageSub}</small>
                </div>
                <span className="ccc-action-tag">{t.community.followNow}</span>
              </div>
            </a>

            {/* 3. Group Facebook */}
            <a
              href="https://www.facebook.com/groups/457999664580741"
              target="_blank"
              rel="noopener noreferrer"
              className="comm-channel-card comm-card-group"
            >
              <div className="ccc-hover-backdrop">
                <img src="./logo-facebook.svg" alt="Group Facebook" className="ccc-full-logo" />
                <div className="ccc-backdrop-overlay" />
              </div>
              <div className="ccc-main-content">
                <div className="ccc-icon-wrap group-bg">
                  <img src="./logo-facebook.svg" alt="Group" className="ccc-badge-logo" />
                </div>
                <div className="ccc-content">
                  <b>{t.community.fbGroup}</b>
                  <small>{t.community.fbGroupSub}</small>
                </div>
                <span className="ccc-action-tag">{t.community.enterGroup}</span>
              </div>
            </a>

            {/* Nhóm Zalo (phụ) */}
            <a
              href="https://zalo.me/g/kmxfzujpa7akgrijn5hk"
              target="_blank"
              rel="noopener noreferrer"
              className="comm-channel-card comm-card-zalo"
            >
              <div className="ccc-hover-backdrop">
                <img src="./logo-zalo.svg" alt="Zalo" className="ccc-full-logo" />
                <div className="ccc-backdrop-overlay" />
              </div>
              <div className="ccc-main-content">
                <div className="ccc-icon-wrap zalo-bg">
                  <img src="./logo-zalo.svg" alt="Zalo" className="ccc-badge-logo" />
                </div>
                <div className="ccc-content">
                  <b>{t.community.zaloGroup}</b>
                  <small>{t.community.zaloGroupSub}</small>
                </div>
                <span className="ccc-action-tag">{t.community.joinNow}</span>
              </div>
            </a>

            {/* Cổng Tổng Hợp gegeteam.xyz */}
            <a
              href="https://gegeteam.xyz"
              target="_blank"
              rel="noopener noreferrer"
              className="comm-channel-card comm-card-portal"
            >
              <div className="ccc-hover-backdrop">
                <img src="./gegeteam-logo.webp" alt="GeGe Team" className="ccc-full-logo ccc-full-logo-gege" />
                <div className="ccc-backdrop-overlay" />
              </div>
              <div className="ccc-main-content">
                <div className="ccc-icon-wrap bio-bg">
                  <img src="./gegeteam-logo.webp" alt="GeGe Portal" className="ccc-badge-logo" />
                </div>
                <div className="ccc-content">
                  <b>{t.community.portal}</b>
                  <small>{t.community.portalSub}</small>
                </div>
                <span className="ccc-action-tag">{t.community.openPortal}</span>
              </div>
            </a>
          </div>
        </section>
      </main>

      <AskFloat lang={lang} />

      <footer className="site-footer">
        <span>{t.footer.rights}</span>
        <span>{t.footer.privacy}&nbsp;&nbsp; {t.footer.terms}</span>
      </footer>
    </div>
  );
}

export default App;
