# ARCHITECTURE_AGENTS.md: Quy Chuẩn Kiến Trúc & Thiết Kế Hệ Thống

Tài liệu này hướng dẫn AI Agent cách giữ ranh giới module sạch sẽ, thiết kế API/Database hợp lý, và ra quyết định kiến trúc nhất quán trong dự án **CookBook**.

---

## 1. Nguyên Tắc Kiến Trúc Cốt Lõi

1. **Tách biệt trách nhiệm (Separation of Concerns)**:
   - Tầng giao tiếp (Router / Controller / UI Component) chỉ nhận input, validate sơ bộ, gọi tầng nghiệp vụ và trả kết quả. Không viết logic nghiệp vụ phức tạp hay query DB trực tiếp trong tầng này.
   - Tầng nghiệp vụ (Service / Use-case) chứa logic xử lý chính, không phụ thuộc vào chi tiết HTTP/UI.
   - Tầng dữ liệu (Repository / Model / DAO) chỉ chịu trách nhiệm truy vấn và ánh xạ dữ liệu.
2. **Tìm trước khi tạo mới**: Luôn tìm xem codebase đã có util, helper, base class hoặc pattern tương tự chưa trước khi tạo cấu trúc mới.
3. **Không over-engineering (YAGNI)**: Không thêm abstraction, interface, factory hay config phức tạp cho tương lai khi hiện tại chỉ có 1 trường hợp sử dụng.
4. **Thay đổi schema/API phải tương thích ngược hoặc có migration rõ ràng**:
   - Mọi thay đổi bảng DB phải đi kèm migration script (nếu dự án dùng Alembic, Prisma, Flyway...) và kiểm tra tác động lên dữ liệu cũ.
   - Không tự ý đổi format response của API đang dùng mà không cập nhật client/test liên quan.

---

## 2. Quản Lý Dependency

- Trước khi cài thư viện mới, tự hỏi: stdlib hoặc thư viện đang có trong dự án có làm được không?
- Chỉ dùng 1 package manager chuẩn của dự án (xem lockfile); luôn cập nhật lockfile cùng manifest (`package.json`, `pyproject.toml`, `go.mod`...).
- Kiểm tra giấy phép (license) và tình trạng bảo trì trước khi đề xuất dependency mới.

---

## 3. Ghi Chép Quyết Định Kiến Trúc (ADR Ngắn)

Khi thực hiện thay đổi kiến trúc lớn (chọn database, đổi luồng auth, tách service, thêm queue/cache), ghi tóm tắt ngắn gồm:
- **Bối cảnh**: Vấn đề cần giải quyết.
- **Quyết định**: Phương án đã chọn.
- **Đánh đổi (Trade-offs)**: Ưu/nhược điểm và các phương án đã loại bỏ.

---

## 4. Tuỳ Chỉnh Theo Dự Án (`CookBook`)

```yaml
Kiến trúc tổng thể   : Tách biệt tầng dữ liệu (js/data.js, js/store.js) khỏi tầng giao diện/điều khiển (js/app.js, js/admin.js)
Cấu trúc thư mục     : index.html, admin.html, css/ (style.css, admin.css), js/ (data.js, store.js, utils.js, app.js, admin.js)
Cơ sở dữ liệu        : Mock JSON (js/data.js) + LocalStorage (js/store.js)
Công cụ Migration    : Không áp dụng (dùng LocalStorage)
Package Manager      : Không dùng package manager (thuần trình duyệt)
```
