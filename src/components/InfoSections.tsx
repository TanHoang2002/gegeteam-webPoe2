import React from 'react';
import { Lang } from '../data';

/* Hai khối nội dung tĩnh (Vì sao chọn GeGe Team + Đánh giá khách hàng)
   được đặt ngay trước Mạng lưới kết nối để Mạng lưới kết nối nằm cuối trang.
   Chữ đổi theo ngôn ngữ đang chọn: mỗi ngôn ngữ chỉ hiện tiếng của mình. */
const ICONS = [
  <svg key="bolt" viewBox="0 0 24 24"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" /></svg>,
  <svg key="shield" viewBox="0 0 24 24"><path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10z" /><path d="m9 11.5 2 2 4-4.5" /></svg>,
  <svg key="globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" /><path d="M2.5 12h19M12 2.5c2.8 2.6 4.2 5.8 4.2 9.5s-1.4 6.9-4.2 9.5c-2.8-2.6-4.2-5.8-4.2-9.5S9.2 5.1 12 2.5z" /></svg>,
  <svg key="sliders" viewBox="0 0 24 24"><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" /></svg>,
];

/* pillars: [tiêu đề, mô tả]; reviews: [nội dung, tên, thời gian] */
const TEXT: Record<Lang, {
  whyTitle: string; whyLead: string; pillars: [string, string][];
  reviewsTitle: string; reviews: [string, string, string][];
}> = {
  vi: {
    whyTitle: 'Vì sao chọn GeGe Team?',
    whyLead: 'Tiến độ của bạn. Ưu tiên của chúng tôi.',
    pillars: [
      ['Giao hàng nhanh, thanh toán ngay', 'Dịch vụ nhanh, trả USDT ngay sau khi hoàn tất.'],
      ['Ưu tiên an toàn & bảo mật', 'An toàn tài khoản, thông tin khu vực được giữ kín.'],
      ['Phục vụ khách hàng toàn cầu', 'Hỗ trợ mọi khu vực, linh hoạt theo từng yêu cầu.'],
      ['Dịch vụ linh hoạt cho mọi nhu cầu', 'Từ đơn nhỏ đến đơn lớn, ngân sách nào cũng có giải pháp.'],
    ],
    reviewsTitle: 'Đánh giá khách hàng',
    reviews: [
      ['Bảng rate Divine rõ ràng, admin phản hồi nhanh, nhận USDT đúng hẹn.', 'Hoàng N.', '2 ngày trước'],
      ['Booster chạy act cập nhật tiến độ mỗi ngày, xong đúng hạn đã chốt.', 'Trung P.', '4 ngày trước'],
      ['Giao dịch suôn sẻ, rate hợp lý, hướng dẫn trên Discord rõ ràng.', 'Alex D.', '6 ngày trước'],
    ],
  },
  en: {
    whyTitle: 'Why choose GeGe Team?',
    whyLead: 'Your progress. Our priority.',
    pillars: [
      ['Fast delivery, instant payment', 'Fast service — you receive USDT as soon as the order is complete.'],
      ['Security & privacy first', 'Your account stays safe and your region information is kept private.'],
      ['Worldwide coverage', 'Every region supported, with terms tailored to each request.'],
      ['Flexible services for every need', 'From small orders to large ones — there is a solution for every budget.'],
    ],
    reviewsTitle: 'Customer reviews',
    reviews: [
      ['Clear Divine rates, quick replies from the admin, and USDT received exactly as promised.', 'Hoàng N.', '2 days ago'],
      ['The booster running my acts posted progress updates every day and finished right on the agreed deadline.', 'Trung P.', '4 days ago'],
      ['Smooth trade, fair rate and clear instructions on Discord.', 'Alex D.', '6 days ago'],
    ],
  },
};

export const InfoSections: React.FC<{ lang?: Lang }> = ({ lang = 'vi' }) => {
  const t = TEXT[lang];
  return (
    <>
      <section className="gg-sec" id="why">
        <div className="gg-in">
          <h2>{t.whyTitle}</h2>
          <p className="gg-lead">{t.whyLead}</p>
          <div className="gg-pillars">
            {t.pillars.map(([title, desc], i) => (
              <div className="gg-pillar" key={title}>
                <span className="gg-ic">{ICONS[i]}</span>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="reviews"
        style={{
          padding: '56px 20px 64px',
          background: '#0a0806',
          borderTop: '1px solid rgba(232,180,90,.16)',
          fontFamily: 'Inter, system-ui, sans-serif',
        }}
      >
        <div style={{ maxWidth: 1120, margin: '0 auto' }}>
          <h2 style={{ fontSize: 'clamp(20px,2.4vw,28px)', margin: '0 0 20px', color: '#eef2f7', fontWeight: 800 }}>
            {t.reviewsTitle}
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(250px,1fr))', gap: 14 }}>
            {t.reviews.map(([quote, name, when]) => (
              <article key={name} style={{ padding: 18, background: 'rgba(232,180,90,.05)', border: '1px solid rgba(232,180,90,.2)', borderRadius: 14 }}>
                <div style={{ color: '#f0b969', letterSpacing: 2, marginBottom: 8 }}>★★★★★</div>
                <p style={{ margin: '0 0 12px', color: '#c6cede', fontSize: 14, lineHeight: 1.6 }}>“{quote}”</p>
                <footer style={{ color: '#7f8b9e', fontSize: 12.5 }}><b style={{ color: '#eef2f7' }}>{name}</b> · {when}</footer>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
