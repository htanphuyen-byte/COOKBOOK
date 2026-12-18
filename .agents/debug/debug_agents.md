# DEBUG_AGENTS.md: Quy Trình Debug Có Phương Pháp

Tài liệu này hướng dẫn AI Agent cách điều tra và sửa lỗi tận gốc (root cause) trong dự án **CookBook**, tránh đoán mò hoặc vá lỗi bề mặt.

---

## 1. Quy Trình 7 Bước Bắt Buộc

1. **Tái hiện (Reproduce)**: Xác định chính xác lệnh, request, dữ liệu đầu vào hoặc thao tác UI gây ra lỗi. Nếu chưa tái hiện được thì chưa kết luận nguyên nhân.
2. **Đọc kỹ lỗi (Read the Trace)**: Đọc toàn bộ thông báo lỗi, đặc biệt là dòng đầu và dòng cuối của stack trace, HTTP status code và log server.
3. **Kiểm tra giả định cơ bản**: Đúng branch chưa? Đã cài đủ dependency? Biến môi trường (`.env`) có đủ không? Cache/build cũ có đang chạy không? Đúng phiên bản runtime (`node -v`, `python --version`) không?
4. **Thu hẹp phạm vi (Isolate)**: Khoanh vùng lỗi thuộc tầng nào (Frontend UI, Network/API, Business Logic, Database, hay Môi trường/OS). Dùng log tạm, debugger hoặc kiểm tra từng bước trung gian.
5. **Đặt giả thuyết & Kiểm chứng**: Nêu rõ giả thuyết nguyên nhân gốc và chứng minh bằng bằng chứng thực tế (giá trị biến, query output, response thật), không sửa thử bừa bãi.
6. **Sửa tối thiểu & Viết Regression Test**:
   - Sửa đúng nguyên nhân gốc với diff nhỏ nhất; không dùng `try/catch` nuốt lỗi để che triệu chứng.
   - Viết test tái hiện đúng bug đó (fail trước khi sửa, pass sau khi sửa).
7. **Dọn dẹp & Xác nhận**: Xóa toàn bộ log debug tạm thời, chạy lại test liên quan và kiểm tra `git diff`.

---

## 2. Quy Tắc Dừng Lại (Anti-Loop)

- Nếu đã thử **quá 2-3 lần** cho cùng một lỗi mà không có tiến triển mới: **dừng lại**, tóm tắt những gì đã thử, kết quả quan sát được và trao đổi với người dùng thay vì tiếp tục đoán.
- Nếu phát hiện lỗi nằm ngoài phạm vi nhiệm vụ hiện tại: ghi chú và báo cho người dùng, không tự ý sửa lan.

---

## 3. Tuỳ Chỉnh Theo Dự Án (`CookBook`)

```yaml
Vị trí Log / Debug     : Browser DevTools Console
Cách bật chế độ Debug  : Mở DevTools (F12) -> Console / Application -> LocalStorage
Healthcheck Endpoint   : http://localhost:8080/index.html
```
