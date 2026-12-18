# REVIEW_AGENTS.md: Quy Chuẩn Review Code & Pull Request

Tài liệu này hướng dẫn AI Agent thực hiện review code khách quan, bắt được lỗi thật và tránh góp ý vụn vặt không cần thiết trong dự án **CookBook**.

---

## 1. Thứ Tự Ưu Tiên Khi Review

1. **Tính đúng đắn (Correctness)**: Logic có giải quyết đúng yêu cầu không? Có bug tiềm ẩn, race condition, off-by-one, hay null/undefined không?
2. **Bảo mật & An toàn dữ liệu**: Có hở auth/RBAC, injection, lộ secret, hoặc thiếu validate ở biên hệ thống không?
3. **Phạm vi thay đổi (Scope & Diff Hygiene)**: Diff có gọn gàng không, hay sửa lan sang code không liên quan, còn `console.log`/`print` debug hoặc code chết?
4. **Hiệu năng & Tài nguyên**: Có vòng lặp truy vấn N+1, đọc file lớn vào RAM không cần thiết, hoặc thiếu đóng kết nối/cleanup không?
5. **Kiểm thử (Tests)**: Hành vi mới hoặc bug vừa sửa đã có test đi kèm chưa? Test có thật sự kiểm tra hành vi chứ không chỉ mock cho có?
6. **Khả năng đọc & Bảo trì**: Tên biến/hàm rõ ràng, giảm lồng nhau bằng early return, comment giải thích *vì sao* (không lặp lại *cái gì*, không chứa mã ticket/thuật ngữ AI).

---

## 2. Phân Loại Mức Độ Phát Hiện

Khi báo cáo kết quả review, phân nhóm rõ ràng để người dùng dễ xử lý:

- **[Blocker / Cao]**: Bug chắc chắn sai, lỗ hổng bảo mật, mất dữ liệu, hỏng build/test. Phải sửa trước khi merge.
- **[Nên sửa / Trung bình]**: Edge case chưa xử lý, vấn đề hiệu năng, code lặp nhiều, thiếu test quan trọng.
- **[Gợi ý / Thấp]**: Cải thiện đặt tên, tách hàm nhỏ cho dễ đọc (tùy chọn).

---

## 3. Mẫu Báo Cáo Review

```markdown
## Kết quả Code Review

**Phạm vi:** <nhánh / danh sách file đã xem>
**Đánh giá chung:** ✅ Sẵn sàng merge | ⚠️ Cần sửa trước khi merge | ❌ Chưa đạt

### Phát hiện cần chú ý
1. **[Cao/Trung/Thấp]** `path/to/file:dòng` - <mô tả vấn đề và lý do> -> *Đề xuất:* <cách sửa ngắn gọn>

### Điểm tốt / Đã kiểm tra ổn
- <tóm tắt ngắn các phần đã đạt>
```

---

## 4. Tuỳ Chỉnh Theo Dự Án (`CookBook`)

```yaml
Quy chuẩn Style / Lint : Giữ 2 spaces, Escape HTML qua CookBookUtils.escapeHtml trước khi render
Điểm hay lỗi của stack : Kiểm tra XSS khi render innerHTML, kiểm tra phân quyền admin ở admin.js, kiểm tra fallback ảnh
```
