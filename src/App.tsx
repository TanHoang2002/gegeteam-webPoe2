import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Calculator,
  Clock3,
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
import { CURRENCIES, CurrencyId, DISCORD, LEAGUES, USDT_VND, buyRateOf, fmtRate, fmtVnd, rateOf } from './data';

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

  // Máy tính USDT nhanh
  const [calcLeague, setCalcLeague] = useState(LEAGUES[0].code);
  const [calcCurrency, setCalcCurrency] = useState<CurrencyId>('divine');
  const [calcAmount, setCalcAmount] = useState<number | string>(0);

  // Bảng tính chỉ hiện khi người dùng bấm BÁN hoặc MUA ở 1 currency
  const [trade, setTrade] = useState<{ cur: CurrencyId; mode: 'sell' | 'buy' } | null>(null);

  const league = LEAGUES.find((x) => x.code === activeLeague) || LEAGUES[0];
  const calcLeagueData = LEAGUES.find((x) => x.code === calcLeague) || LEAGUES[0];
  const isBuyMode = trade?.mode === 'buy';
  const calcRate = isBuyMode ? buyRateOf(calcLeagueData, calcCurrency) : rateOf(calcLeagueData, calcCurrency);
  const calcUnit = CURRENCIES.find((c) => c.id === calcCurrency)!.unit[lang];

  const numericCalcAmount = typeof calcAmount === 'number' ? calcAmount : (parseFloat(calcAmount) || 0);
  const calcTotalUsdt = numericCalcAmount * calcRate;
  const calcTotalVnd = Math.round(calcTotalUsdt * USDT_VND);

  const [guidePrefill, setGuidePrefill] = useState<GuidePrefill>({ league: LEAGUES[0].code, currency: 'divine', amount: 0, n: 0 });

  // Bấm BÁN / MUA ở ô currency → mở bảng tính tương ứng
  const openTrade = (cur: CurrencyId, mode: 'sell' | 'buy') => {
    setCalcLeague(activeLeague);
    setCalcCurrency(cur);
    setTrade({ cur, mode });
  };

  // Cuộn tới bảng tính sau khi nó được render
  useEffect(() => {
    if (!trade) return;
    const id = window.setTimeout(() => {
      document.getElementById('calc-widget')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
    return () => window.clearTimeout(id);
  }, [trade]);

  const mirrorInDivine = useMemo(() => Math.round(league.mirror / league.divine), [league]);

  return (
    <div className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <EmberField />
      <header className="site-header">
        <a className="brand" href="../../" title="Về trang chủ GeGe Team" aria-label="Về trang chủ GeGe Team">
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
            href="https://discord.gg/t2fPyUPGY"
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
            <span>{lang === 'vi' ? '🇻🇳 VN' : '🇬🇧 EN'}</span>
          </button>
          <button
            className="menu-toggle"
            aria-label="Mở menu"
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
            <div className="poe2-logo" role="img" aria-label="Path of Exile 2">
              PATH OF EXILE <b>II</b>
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
              <p>{t.pricing.subtitle}</p>
            </div>
            <div className="updated updated-orange">
              <span className="live-pulse-dot" />
              {t.pricing.updated} <b>{t.pricing.justNow}</b>
            </div>
          </div>

          <div className="market-panel">
            <div className="market-toolbar">
              <div className="game-select-wrap">
                <div className="game-select-toggle static">
                  <Gamepad2 size={18} />
                  <span>
                    <small>{t.pricing.viewingGame}</small>
                    <b>PATH OF EXILE 2</b>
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

            {/* Server: chỉ 1 server mới (NEW LEAGUE) */}
            <div className={`region-grid league-grid ${LEAGUES.length === 1 ? 'is-single' : ''}`}>
              {LEAGUES.map((lg) => {
                const isSelected = activeLeague === lg.code;
                return (
                  <button
                    key={lg.code}
                    type="button"
                    className={`region-card league-card ${isSelected ? 'selected' : ''}`}
                    onClick={() => setActiveLeague(lg.code)}
                  >
                    <div className="rc-main-content">
                      <b className="rc-title">{lg.name[lang]}</b>
                      <span className="rc-meta">
                        <span>{lg.sub[lang]}</span>
                        <i className="rc-meta-sep">•</i>
                        <span>Divine · Mirror</span>
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="active-region">
              <span>
                {t.pricing.viewing} <b>{league.name[lang]} · {league.sub[lang]}</b>
              </span>
              <small>{t.pricing.hintClick}</small>
            </div>

            {/* Hai ô currency: mỗi ô có nút BÁN / MUA để mở bảng tính */}
            <div className="currency-grid">
              {CURRENCIES.map((cur) => {
                const rate = rateOf(league, cur.id);
                const buy = buyRateOf(league, cur.id);
                const isActive = trade?.cur === cur.id;
                return (
                  <div key={cur.id} className={`currency-card ${isActive ? 'selected' : ''}`}>
                    <img src={cur.icon} alt="" className="cc-icon" />
                    <span className="cc-name">
                      <b>{cur.name[lang]}</b>
                      <small>{t.pricing.rateWord} · {t.pricing.perUnit} {cur.unit[lang]}</small>
                    </span>
                    <span className="cc-rates">
                      <span className="cc-rate">
                        <small>{t.pricing.rateSellShort}</small>
                        <b>{fmtRate(rate)}</b>
                      </span>
                      <span className="cc-rate cc-rate-buy">
                        <small>{t.pricing.rateBuyShort}</small>
                        <b>{fmtRate(buy)}</b>
                      </span>
                    </span>
                    <span className="cc-actions">
                      <button
                        type="button"
                        className="cc-btn cc-btn-sell"
                        onClick={() => openTrade(cur.id, 'sell')}
                      >
                        {t.pricing.sellBtn} <ArrowRight size={14} />
                      </button>
                      <button
                        type="button"
                        className="cc-btn cc-btn-buy"
                        onClick={() => openTrade(cur.id, 'buy')}
                      >
                        {t.pricing.buyBtn}
                      </button>
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="currency-note">{t.pricing.mirrorNote.replace('1.200', mirrorInDivine.toLocaleString('vi-VN')).replace('1,200', mirrorInDivine.toLocaleString('en-US'))} · {lang === 'vi' ? 'rate tham khảo, chốt lại trên Discord trước khi trade' : 'reference rate, confirmed on Discord before the trade'}.</p>

            {/* Chưa chọn BÁN/MUA → chỉ hiện gợi ý */}
            {!trade && (
              <div className="calc-hint" aria-live="polite">
                <Calculator size={18} color="#e8b45a" />
                <span>{t.calculator.hintPick}</span>
              </div>
            )}

            {/* BẢNG TÍNH — chỉ hiện sau khi bấm BÁN hoặc MUA */}
            {trade && (
              <div className={`quick-calculator-card calc-board ${isBuyMode ? 'is-buy' : 'is-sell'}`} id="calc-widget">
                <div className="calc2-head">
                  <div className="calc2-head-left">
                    <Calculator size={20} color={isBuyMode ? '#7cc7ff' : '#e8b45a'} />
                    <div>
                      <div className="calc2-title">
                        {isBuyMode ? t.calculator.buyBoardTitle : t.calculator.boardTitle}
                        <span className="calc2-title-cur">
                          {' '}· {CURRENCIES.find((c) => c.id === trade.cur)!.name[lang]}
                        </span>
                      </div>
                      <div className="calc2-sub">
                        {isBuyMode ? t.calculator.buyBoardSub : t.calculator.boardSub}
                      </div>
                    </div>
                  </div>

                  <div className="calc2-head-right">
                    <div className="calc2-modes">
                      <button
                        type="button"
                        className={`calc2-mode ${!isBuyMode ? 'active' : ''}`}
                        onClick={() => setTrade({ cur: calcCurrency, mode: 'sell' })}
                      >
                        {t.pricing.modeSell}
                      </button>
                      <button
                        type="button"
                        className={`calc2-mode ${isBuyMode ? 'active' : ''}`}
                        onClick={() => setTrade({ cur: calcCurrency, mode: 'buy' })}
                      >
                        {t.pricing.modeBuy}
                      </button>
                    </div>
                    <button
                      type="button"
                      className="calc2-close"
                      aria-label={t.calculator.close}
                      title={t.calculator.close}
                      onClick={() => setTrade(null)}
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>

                <div className="calc2-body">
                  {/* Bước 1: chọn loại currency */}
                  <div className="calc2-step">
                    <div className="calc2-step-label">
                      <em>1</em> {isBuyMode ? t.calculator.stepCurrencyBuy : t.calculator.stepCurrency}
                    </div>
                    <div className="calc2-cur-grid">
                      {CURRENCIES.map((cur) => {
                        const active = calcCurrency === cur.id;
                        const curRate = isBuyMode ? buyRateOf(calcLeagueData, cur.id) : rateOf(calcLeagueData, cur.id);
                        return (
                          <button
                            key={cur.id}
                            type="button"
                            className={`calc2-cur ${active ? 'selected' : ''}`}
                            onClick={() => {
                              setCalcCurrency(cur.id);
                              setTrade({ cur: cur.id, mode: trade.mode });
                            }}
                          >
                            <img src={cur.icon} alt="" />
                            <span className="calc2-cur-name">
                              <b>{cur.name[lang]}</b>
                              <small>
                                {fmtRate(curRate)} / 1 {cur.unit[lang]}
                              </small>
                            </span>
                            <span className="calc2-cur-check">{active ? '✓' : ''}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Bước 2: nhập số lượng */}
                  <div className="calc2-step">
                    <div className="calc2-step-label">
                      <em>2</em> {isBuyMode ? t.calculator.stepAmountBuy : t.calculator.stepAmount}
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
                      {[100, 500, 1000, 5000, 10000].map((n) => (
                        <button key={n} type="button" onClick={() => setCalcAmount(n)}>
                          {n.toLocaleString('vi-VN')}
                        </button>
                      ))}
                      <button type="button" className="calc2-clear" onClick={() => setCalcAmount(0)}>
                        {t.calculator.clear}
                      </button>
                    </div>
                    <div className="calc2-eq">
                      {numericCalcAmount.toLocaleString('vi-VN')} {calcUnit} × {fmtRate(calcRate)}
                    </div>
                  </div>

                  {/* Bước 3: kết quả */}
                  <div className="calc2-result">
                    <div className="calc2-result-label">
                      <em>3</em> {isBuyMode ? t.calculator.stepPay : t.calculator.stepResult}
                    </div>
                    <div className="calc2-result-usdt">
                      {calcTotalUsdt.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      <span> USDT</span>
                    </div>
                    <div className="calc2-result-vnd">
                      ≈ {calcTotalVnd.toLocaleString('vi-VN')} đ
                    </div>
                    {isBuyMode ? (
                      <a
                        href={DISCORD}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="calc2-sell"
                      >
                        {t.calculator.buyNow} <ArrowRight size={16} />
                      </a>
                    ) : (
                      <a
                        href="#currency-guide"
                        className="calc2-sell"
                        onClick={() =>
                          setGuidePrefill((p) => ({
                            league: calcLeague,
                            currency: calcCurrency,
                            amount: numericCalcAmount,
                            n: p.n + 1,
                          }))
                        }
                      >
                        {t.calculator.sellNow} <ArrowRight size={16} />
                      </a>
                    )}
                    <div className="calc2-pay">
                      <img src="./usdt-icon.svg" alt="USDT" />
                      {isBuyMode ? t.calculator.buyPayNote : t.calculator.payoutNote}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="market-footer">
              <span>
                <Clock3 size={15} /> {t.pricing.footerNote}
              </span>
              <a href="#currency-guide">
                {t.pricing.footerLink} <ArrowRight size={14} />
              </a>
            </div>
          </div>
        </section>

        <section className="support-section unified-booster-section" id="boost">
          <BoosterSection lang={lang} />
        </section>

        <section className="support-section unified-booster-section kinah-guide-section" id="currency-guide">
          <CurrencyGuide lang={lang} prefill={guidePrefill} />
        </section>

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
              href="https://discord.gg/t2fPyUPGY"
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
