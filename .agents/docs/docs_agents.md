# DOCS_AGENTS.md: Quy Chuẩn Tài Liệu & Bàn Giao

Tài liệu này hướng dẫn AI Agent cách viết và duy trì tài liệu đồng bộ với mã nguồn trong dự án **CookBook**.

---

## 1. Nguyên Tắc Viết Tài Liệu

1. **Trung thực với code thực tế**: Chỉ ghi vào tài liệu những file, endpoint, biến môi trường, lệnh chạy và hành vi đã thực sự tồn tại và được kiểm chứng trong repo. Không viết tài liệu cho tính năng chưa làm.
2. **Cập nhật đồng bộ khi code thay đổi**:
   - Thêm biến môi trường mới -> cập nhật `.env.example` (chỉ giá trị mẫu) và hướng dẫn cài đặt.
   - Thêm/đổi lệnh chạy, script, hoặc dependency hệ thống -> cập nhật `README.md`.
   - Thêm/đổi API endpoint hoặc schema -> cập nhật mô tả API / OpenAPI / docstrings liên quan.
3. **Ngắn gọn, dễ tra cứu**: Dùng bảng, khối lệnh copy-paste chạy được ngay, tránh văn phong dài dòng.
4. **Sạch sẽ**: Không ghi mã ticket nội bộ hay tên AI skill/agent vào tài liệu kỹ thuật công khai.

---

## 2. Tuỳ Chỉnh Theo Dự Án (`CookBook`)

```yaml
Tài liệu chính         : README.md, AGENTS.md
Chuẩn Docstring        : JSDoc comment ngắn gọn đầu file và hàm
API Docs / Swagger URL : Chưa thiết lập (Mock Store tại js/store.js)
```
