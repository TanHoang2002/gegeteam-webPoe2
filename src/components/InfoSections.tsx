import React from 'react';

/* Hai khối nội dung tĩnh (Vì sao chọn GeGe Team + Đánh giá khách hàng)
   được đặt ngay trước Mạng lưới kết nối để Mạng lưới kết nối nằm cuối trang. */
export const InfoSections: React.FC = () => (
  <>
    <section className="gg-sec" id="why">
      <div className="gg-in">
        <h2>Vì sao chọn GeGe Team? · Why choose GeGeTeam?</h2>
        <p className="gg-lead">Tiến độ của bạn. Ưu tiên của chúng tôi. · Your progress. Our priority.</p>
        <div className="gg-pillars">
          <div className="gg-pillar">
            <span className="gg-ic"><svg viewBox="0 0 24 24"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" /></svg></span>
            <h3>Giao hàng nhanh, thanh toán ngay</h3>
            <p>Fast delivery, instant payment — dịch vụ nhanh, trả USDT ngay sau khi hoàn tất.</p>
          </div>
          <div className="gg-pillar">
            <span className="gg-ic"><svg viewBox="0 0 24 24"><path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10z" /><path d="m9 11.5 2 2 4-4.5" /></svg></span>
            <h3>Ưu tiên an toàn &amp; bảo mật</h3>
            <p>Security &amp; privacy first — an toàn tài khoản, thông tin khu vực được giữ kín.</p>
          </div>
          <div className="gg-pillar">
            <span className="gg-ic"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" /><path d="M2.5 12h19M12 2.5c2.8 2.6 4.2 5.8 4.2 9.5s-1.4 6.9-4.2 9.5c-2.8-2.6-4.2-5.8-4.2-9.5S9.2 5.1 12 2.5z" /></svg></span>
            <h3>Phục vụ khách hàng toàn cầu</h3>
            <p>Worldwide coverage — hỗ trợ mọi khu vực, linh hoạt theo từng yêu cầu.</p>
          </div>
          <div className="gg-pillar">
            <span className="gg-ic"><svg viewBox="0 0 24 24"><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" /></svg></span>
            <h3>Dịch vụ linh hoạt cho mọi nhu cầu</h3>
            <p>Flexible services — từ đơn nhỏ đến đơn lớn, ngân sách nào cũng có giải pháp.</p>
          </div>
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
          Đánh giá khách hàng · Customer reviews
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(250px,1fr))', gap: 14 }}>
          <article style={{ padding: 18, background: 'rgba(232,180,90,.05)', border: '1px solid rgba(232,180,90,.2)', borderRadius: 14 }}>
            <div style={{ color: '#f0b969', letterSpacing: 2, marginBottom: 8 }}>★★★★★</div>
            <p style={{ margin: '0 0 12px', color: '#c6cede', fontSize: 14, lineHeight: 1.6 }}>“Bảng rate Divine rõ ràng, admin phản hồi nhanh, nhận USDT đúng hẹn.”</p>
            <footer style={{ color: '#7f8b9e', fontSize: 12.5 }}><b style={{ color: '#eef2f7' }}>Hoàng N.</b> · 2 ngày trước</footer>
          </article>
          <article style={{ padding: 18, background: 'rgba(232,180,90,.05)', border: '1px solid rgba(232,180,90,.2)', borderRadius: 14 }}>
            <div style={{ color: '#f0b969', letterSpacing: 2, marginBottom: 8 }}>★★★★★</div>
            <p style={{ margin: '0 0 12px', color: '#c6cede', fontSize: 14, lineHeight: 1.6 }}>“Booster chạy act cập nhật tiến độ mỗi ngày, xong đúng hạn đã chốt.”</p>
            <footer style={{ color: '#7f8b9e', fontSize: 12.5 }}><b style={{ color: '#eef2f7' }}>Trung P.</b> · 4 ngày trước</footer>
          </article>
          <article style={{ padding: 18, background: 'rgba(232,180,90,.05)', border: '1px solid rgba(232,180,90,.2)', borderRadius: 14 }}>
            <div style={{ color: '#f0b969', letterSpacing: 2, marginBottom: 8 }}>★★★★★</div>
            <p style={{ margin: '0 0 12px', color: '#c6cede', fontSize: 14, lineHeight: 1.6 }}>“Smooth trade, fair rate and clear instructions on Discord.”</p>
            <footer style={{ color: '#7f8b9e', fontSize: 12.5 }}><b style={{ color: '#eef2f7' }}>Alex D.</b> · 6 days ago</footer>
          </article>
        </div>
      </div>
    </section>
  </>
);
