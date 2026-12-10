# GeGe Team — Path of Exile 2

Trang dịch vụ POE 2 của GeGe Team, dựng lại từ bố cục trang AION 2 (`gegeteam-webAion2`):

- **Bảng giá thu mua Divine Orb / Mirror of Kalandra** theo league (League mùa Softcore/Hardcore, Standard, Hardcore) — thanh toán **USDT**.
- **Máy tính USDT nhanh**: chọn league + loại currency + số lượng → tổng USDT (kèm quy đổi VNĐ tham khảo).
- **Boosting căn bản**: leveling 1–100, chạy act (Act 1–3 + Cruel), Ascendancy 4 điểm (Trial of the Sekhemas + Trial of Chaos).
- **Dịch vụ cao cấp**: build account trọn gói, craft gear endgame, đơn theo yêu cầu.
- **Phiếu bán currency** cuối trang: tự tính USDT, sao chép phiếu gửi admin qua Discord.
- Song ngữ Việt / Anh, responsive mobile.

## Chạy local

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # xuất dist/
npm run typecheck
```

## Cập nhật rate & nội dung

| Nội dung | File |
| --- | --- |
| Rate thu mua Divine / Mirror theo league, tên league, tỷ giá VNĐ tham khảo | `src/data.ts` |
| Danh sách dịch vụ boosting (tên, mô tả, lựa chọn) | `src/components/BoosterSection.tsx` |
| Chữ nghĩa giao diện (VI/EN) | `src/translations.ts`, `src/components/CurrencyGuide.tsx` |
| Màu sắc / theme vàng đồng | `src/poe2-theme.css` |
| Ảnh nền hero, icon divine/mirror, ảnh thẻ dịch vụ | `public/` |

Rate trong `src/data.ts` là **rate mẫu** — admin chốt lại trên Discord trước mỗi lần trade.
Tên league hiện tại đổi theo mùa: sửa `name` / `sub` trong `LEAGUES`.

Giá boosting để "Thương lượng": chốt giá USDT với khách trên Discord trước khi bắt đầu (giống trang POE 1).
