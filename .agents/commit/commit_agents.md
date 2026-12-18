# COMMIT_AGENTS.md: Quy Chuẩn Commit Git Dành Cho Agent (Commit Agent Rules)

Tài liệu này định nghĩa toàn bộ quy chuẩn bắt buộc khi Agent tạo hoặc đề xuất các lệnh `git add`, `git commit` và `git push` trong dự án **CookBook**.

> **Lưu ý thích ứng dự án**: Nếu dự án vẫn còn placeholder `{{...}}`, hãy chạy quy trình trong `.agents/edit_for_agents.md` để cập nhật `scope` và ví dụ commit theo đúng cấu trúc repo hiện tại.

---

## 1. Nguyên Tắc Cốt Lõi (Core Principles)

### 1.1. CHỈ GỬI LỆNH: TUYỆT ĐỐI KHÔNG TỰ Ý COMMIT / PUSH
- **Quy tắc**: Mặc định sau khi code xong, Agent **chỉ được viết ra khối lệnh `git add`, `git commit` và `git push` trong nội dung chat** để người dùng tự kiểm tra và quyết định chạy.
- **Cấm**: Tuyệt đối **KHÔNG** tự ý chạy lệnh `git commit` hoặc `git push` trong terminal ngầm.
- **Ngoại lệ duy nhất**: Agent CHỈ ĐƯỢC PHÉP chạy lệnh commit/push khi và chỉ khi **người dùng có yêu cầu rõ ràng**, ví dụ:
  - *"Hãy commit giúp tôi"* / *"Commit hộ tôi"*
  - *"Hãy push lên hộ tôi"* / *"Push code giúp tôi"*
  - Các câu có ngữ nghĩa tương đương yêu cầu Agent thực thi trực tiếp.
- **Luôn tự động ghi lệnh commit và push cho người dùng**: Khi hoàn thành công việc hoặc chuẩn bị commit, Agent **luôn luôn tự động ghi thêm khối lệnh commit và push (`git add`, `git commit`, `git push`)** trong nội dung chat để người dùng tự commit và push. **Đặc biệt lưu ý: Nếu người dùng cho phép hoặc yêu cầu Agent tự commit và push, Agent sau khi thực hiện xong vẫn bắt buộc phải ghi lại đầy đủ các câu lệnh này trong phản hồi chat** để người dùng theo dõi và lưu trữ lịch sử thao tác.

---

### 1.2. BẮT BUỘC KIỂM TRA `.gitignore` - TUYỆT ĐỐI KHÔNG TỰ Ý DÙNG CỜ `-f`
- **Kiểm tra `.gitignore` trước**: Trước khi đề xuất lệnh commit hoặc add, Agent phải luôn kiểm tra đối chiếu xem các file có nằm trong `.gitignore` hay không (đặc biệt là file môi trường `.env`, khóa bí mật, API key, token, file nhị phân, database hay file rác hệ thống).
- **Tuyệt đối KHÔNG tự ý dùng cờ `-f`**: Nếu một file nằm trong `.gitignore`, Agent **tuyệt đối KHÔNG được tự ý dùng `git add -f` hoặc `git push -f`** để ép Git theo dõi hay đẩy file đó lên remote repository.
- **Phải báo cáo và xin ý kiến người dùng trước**: Khi phát hiện file cần commit đang bị `.gitignore` chặn, Agent phải dừng lại, báo cáo rõ ràng cho người dùng (nêu tên file, lý do bị chặn và rủi ro nếu commit) và chờ câu trả lời xác nhận từ người dùng.
- **Lệnh commit/add/push mặc định KHÔNG chứa `-f`**: Toàn bộ các câu lệnh Git do Agent đề xuất mặc định **tuyệt đối không được chứa cờ `-f` / `--force`**. Chỉ được phép đề xuất lệnh có cờ `-f` khi và chỉ khi người dùng đã có câu trả lời xác nhận chấp thuận rõ ràng trong chat.

---

### 1.3. TUYỆT ĐỐI KHÔNG chứa mã ticket hoặc từ khóa bị cấm của dự án
- **BỊ CẤM**: Không ghi mã ticket nội bộ hoặc từ khóa bị cấm (`WIP, TEMP, PROJ`) trong commit message, trừ khi dự án có quy ước riêng yêu cầu gắn mã issue vào cuối dòng.
- **Lý do**: Tránh làm nhiễu lịch sử commit và bảo đảm tính đồng bộ, sạch sẽ của Git log dự án.
- **Ví dụ**:
  - ❌ `feat(docs): update PROJ-92 document operations`
  - ✅ `feat(documents): implement document list view and operations`

---

### 1.4. TUYỆT ĐỐI KHÔNG chứa số Phase / Phrase / Sprint trong commit
- **BỊ CẤM**: Không ghi `phase 1`, `phase 4`, `phrase 4`, `giai đoạn 4`, `sprint 1`... trong commit message.
- **Lý do**: Commit message phải mô tả **bản chất kỹ thuật** của thay đổi (tính năng gì, sửa gì, refactor gì). Số thứ tự phase chỉ là kế hoạch quản lý dự án tạm thời, trong khi Git log là lịch sử vĩnh viễn của codebase.
- **Ví dụ**:
  - ❌ `feat(sidebar): implement dynamic navigation loading for phase 2`
  - ✅ `feat(sidebar): implement dynamic navigation loading and role sync`

---

### 1.5. Chia commit theo nhóm file liên quan (Atomic Commits)
- **Không commit hỗn tạp**: Không dùng `git add .` hoặc `git add -A` bừa bãi để gom những file không liên quan vào một commit khổng lồ.
- **Nhóm file cùng nhiệm vụ logic**:
  - Cụm Database / Models: Đi chung với nhau hoặc kèm file schema/migration liên quan trực tiếp.
  - Cụm Backend Schemas / DTOs & Services: Gom logic nghiệp vụ và schema cùng module.
  - Cụm API Endpoints / Routers: Gom các router endpoint xử lý API liên quan.
  - Cụm Frontend Components / Logic: Gom file giao diện, style và script đi kèm tính năng.
  - Cụm Test Suite: Gom các test case kiểm thử tương ứng.
- **Được phép gộp chung khi có sự phụ thuộc chặt chẽ**: Nếu file B không thể hoạt động hoặc không thể kiểm thử nếu thiếu file A (ví dụ: cập nhật giao diện đi kèm bài kiểm thử tương ứng), có thể gộp chung thành một commit hoàn chỉnh.

---

### 1.6. Tuân thủ chuẩn Conventional Commits
Định dạng bắt buộc:
```text
<type>(<scope>): <mô tả ngắn gọn, súc tích>
```
Hoặc dạng rút gọn khi không cần scope:
```text
<type>: <mô tả ngắn gọn, súc tích>
```

#### Các `type` được phép:
* **`feat`**: Tính năng mới (endpoints, models, services, UI components, pages...).
* **`fix`**: Sửa lỗi bug (logic, null pointer, sai định dạng, lệch endpoint...).
* **`refactor`**: Tái cấu trúc code (đổi tên biến/hàm, dọn dẹp logic mà không thay đổi hành vi nghiệp vụ).
* **`docs`**: Cập nhật tài liệu (README.md, docstrings, hướng dẫn...).
* **`test`**: Thêm mới hoặc chỉnh sửa file test.
* **`style`**: Format code, CSS/styling thuần túy mà không ảnh hưởng logic.
* **`chore`**: Cấu hình build tool, linter, dependencies (`package.json`, `pyproject.toml`, `.gitignore`...).
* **`perf`**: Cải thiện hiệu năng xử lý (tối ưu truy vấn, bộ nhớ, thuật toán...).

#### Các `scope` phổ biến trong dự án:
* Mặc định: `core`, `api`, `auth`, `ui`, `layout`, `db`, `tests`, `docs`, `ci`, `config`.
* Theo dự án (`CookBook`): `ui, admin, store, data, styles, docs` *(cập nhật từ cấu trúc module thực tế của repo)*.

---

### 1.7. TUYỆT ĐỐI KHÔNG đưa tên skill hay công cụ AI vào commit message
- **Quy tắc**: Khi Agent sử dụng bất kỳ skill hay công cụ nào (ví dụ: `design-taste-frontend`, `charles-unslop`, `charles-polish`, `graphify`, `agent-reach`...) thì **tuyệt đối không được ghi tên skill hay công cụ đó vào commit message**.
- **Lý do**: Skill là phương thức hỗ trợ Agent trong quá trình thực hiện nhiệm vụ, còn commit message chỉ mô tả bản chất kỹ thuật của những gì thực sự thay đổi trong codebase.
- **Ví dụ**:
  - ❌ `style(pricing): refine billing dashboard UI with design taste and unslop principles`
  - ❌ `feat(docs): extract code architecture using graphify skill`
  - ✅ `style(pricing): refine billing dashboard UI`
  - ✅ `feat(docs): update code architecture and dependency graph`

---

## 2. Quy Trình 3 Bước Trước Khi Đưa Lệnh Commit

Mỗi khi agent hoàn thành một phần việc, phải thực hiện:

1. **Bước 1: Kiểm tra thay đổi thực tế và đối chiếu `.gitignore`**:
   Chạy `git status` và `git diff` để biết chính xác những file nào đã sửa/thêm mới. Đảm bảo không còn file rác, dữ liệu nhạy cảm hoặc code debug tạm thời. Kiểm tra kỹ xem có file nào thuộc `.gitignore` không; tuyệt đối không dùng cờ `-f` để ép thêm file.

2. **Bước 2: Phân nhóm các file**:
   Tách danh sách file thành 1 hoặc nhiều nhóm độc lập theo logic chức năng. Xác minh các bài test liên quan đã vượt qua thành công.

3. **Bước 3: Hiển thị khối lệnh commit & push hoàn chỉnh (cho người dùng tự chạy hoặc theo dõi)**:
   Gửi khối lệnh `git add <danh_sách_file_liên_quan>` cụ thể, `git commit -m "..."` và `git push` (hoặc `git push origin <branch>`) rõ ràng để người dùng chủ động chạy. Ngay cả khi người dùng cho phép hoặc yêu cầu Agent tự chạy commit/push, Agent vẫn bắt buộc phải in đầy đủ các câu lệnh này trong phản hồi chat. Tuyệt đối không chèn cờ `-f` vào các câu lệnh mặc định khi chưa có xác nhận từ người dùng.

---

## 3. Mẫu Commit Chuẩn (Tham Khảo Chung)

> Phần này sẽ được `.agents/edit_for_agents.md` thay thế bằng đường dẫn và `scope` thực tế của dự án khi khởi tạo.

### A. Nhóm Giao Diện (Frontend / UI)
```bash
git add src/frontend/components/Header.tsx src/frontend/styles/header.css
git commit -m "feat(layout): show brand logo on header when sidebar is collapsed"
```

### B. Nhóm Backend / API & Services
```bash
git add src/backend/schemas/user.py src/backend/services/user_service.py
git commit -m "feat(users): implement user schemas and profile update service"
```

```bash
git add src/backend/routers/auth.py src/backend/services/auth_service.py
git commit -m "feat(auth): add password hashing and token verification"
```

### C. Nhóm Kiểm Thử (Tests)
```bash
git add tests/test_auth.py
git commit -m "test(auth): add unit and regression tests for token expiration"
```

### D. Nhóm Cấu Hình & Tài Liệu (Config & Docs)
```bash
git add pyproject.toml .gitignore
git commit -m "chore(config): integrate linter rules and ignore local artifacts"
```
