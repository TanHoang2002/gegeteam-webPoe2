import React, { useState } from 'react';
import './booster-wow.css';
import { DISCORD } from '../data';

/* Hai nút nổi cố định ở hai góc dưới màn hình:
   - Góc trái dưới: "Đặt câu hỏi" (mở Discord để hỏi admin) — có nút x nhỏ để ẩn; mở lại trang sẽ hiện lại
   - Góc phải dưới: "Discord" */
export const AskFloat: React.FC<{ lang?: 'vi' | 'en' }> = ({ lang = 'vi' }) => {
  const [showAsk, setShowAsk] = useState(true);

  return (
    <>
      {showAsk && (
        <div className="ask-float-wrap ask-float-left">
          <a
            className="ask-float"
            href={DISCORD}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={lang === 'vi' ? 'Đặt câu hỏi qua Discord' : 'Ask a question on Discord'}
          >
            <span className="af-mail" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 6.5 8.5 6.5 8.5-6.5" /></svg>
            </span>
            <span className="af-line">{lang === 'vi' ? 'Đặt câu hỏi' : 'Ask a question'}</span>
            <svg className="af-pen" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M17 3.5a2.1 2.1 0 0 1 3 3L8 18.5l-4 1 1-4Z" /><path d="m15 5.5 3 3" /></svg>
          </a>
          <button
            type="button"
            className="ask-float-close"
            aria-label={lang === 'vi' ? 'Ẩn nút đặt câu hỏi' : 'Hide the ask button'}
            title={lang === 'vi' ? 'Ẩn nút đặt câu hỏi' : 'Hide the ask button'}
            onClick={() => setShowAsk(false)}
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
      )}
      <div className="ask-float-wrap ask-float-right">
        <a
          className="ask-float"
          href={DISCORD}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Discord"
        >
          <span className="af-mail af-mail-discord" aria-hidden="true">
            <img src="./logo-discord.svg" alt="" />
          </span>
          <span className="af-line">Discord</span>
        </a>
      </div>
    </>
  );
};
