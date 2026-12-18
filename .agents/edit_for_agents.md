# EDIT_FOR_AGENTS.md: Quy Trình Tự Động Thích Ứng `.agents/` Theo Dự Án Hiện Tại

Tài liệu này hướng dẫn AI Agent **tự động khảo sát repository hiện tại và chỉnh sửa toàn bộ các file quy chuẩn trong thư mục `.agents/`** sao cho khớp 100% với ngôn ngữ, framework, cấu trúc thư mục, lệnh kiểm thử, và quy ước thực tế của dự án.

---

## 1. Khi Nào Agent Phải Tự Động Chạy Quy Trình Này?

Agent **BẮT BUỘC** kích hoạt quy trình trong file này ngay khi gặp một trong các trường hợp sau:
1. Phát hiện trong `AGENTS.md` hoặc các file trong `.agents/` vẫn còn chứa placeholder dạng `{{...}}` (như `CookBook`, `HTML5, CSS3, Vanilla JavaScript (ES6+), Mock JSON + LocalStorage`, `node -c js/data.js && node -c js/store.js && node -c js/utils.js && node -c js/app.js && node -c js/admin.js`...).
2. Thư mục `.agents/` vừa được sao chép từ dự án mẫu (`my-own-agent-skills`) sang một dự án mới.
3. Người dùng yêu cầu rõ ràng hoặc nói các câu có ngữ nghĩa tương đương như: *"chỉnh skill sao cho phù hợp với dự án"*, *"chỉnh các phần hiện có cho đồng bộ với dự án"*, *"cập nhật `.agents/` cho dự án này"*, *"khởi tạo quy chuẩn agent"*, *"đồng bộ `.agents` theo codebase"*, hoặc *"chạy `edit_for_agents.md`"* (kể cả khi `project.adapted` đã là `true`, Agent vẫn tự động đọc lại dự án hiện tại và đối chiếu các phần cần thiết để điều chỉnh cho hợp lý).
4. Dự án vừa thay đổi kiến trúc lớn (đổi framework, thêm/đổi test runner, đổi cấu trúc thư mục `src/`).

---

## 2. Quy Trình 4 Bước Tự Động Thích Ứng

### Bước 1: Khảo sát nhanh toàn bộ dự án hiện tại (Chỉ-đọc)
Không đoán mò. Agent phải kiểm tra các nguồn sự thật sau trong repo:

1. **Thông tin tổng quan & kiến trúc**:
   - Đọc `README.md`, `CONTRIBUTING.md`, `docs/` (nếu có).
   - Liệt kê cấu trúc thư mục cấp 1 và cấp 2 (bỏ qua `node_modules`, `.git`, `.venv`, `dist`, `build`).
2. **Tech stack, lệnh chạy, lint, typecheck & test**:
   - Node/JS/TS: `package.json` (`scripts`, `dependencies`, `devDependencies`), `tsconfig.json`, `.eslintrc*`, `prettier*`, `tailwind.config.*`.
   - Python: `pyproject.toml`, `requirements*.txt`, `pytest.ini`, `ruff.toml`, `pyrightconfig.json`.
   - Go / Rust / Java / .NET / PHP: `go.mod`, `Cargo.toml`, `pom.xml`, `build.gradle`, `*.sln`, `composer.json`.
   - Build & CI/CD: `Makefile`, `justfile`, `Dockerfile`, `docker-compose*.yml`, `.github/workflows/*.yml`, `.gitlab-ci.yml`.
3. **Biến môi trường & Bảo mật**:
   - Kiểm tra `.env.example` (tuyệt đối không đọc hoặc lộ nội dung file `.env` thật ra chat) và `.gitignore`.
4. **Lịch sử Git & Phong cách commit**:
   - Chạy `git log -n 20 --oneline` để xem quy ước commit message thực tế (`type(scope): ...`), ngôn ngữ commit (Anh/Việt), và các `scope` hay dùng.
5. **Frontend & Design System (nếu dự án có UI)**:
   - Tìm thư mục giao diện (`src/frontend`, `frontend/`, `app/`, `src/components/`, `styles/`...).
   - Kiểm tra file CSS gốc / Tailwind config / theme để lấy bảng màu, font chữ, design tokens thực tế.

---

### Bước 2: Tạo file kích hoạt gốc & Cập nhật từng thư mục trong `.agents/`

Trước tiên, nếu ở thư mục gốc của repo hiện tại chưa có `AGENTS.md` (do người dùng chỉ copy thư mục `.agents/` vào dự án mới), Agent phải **sao chép nội dung từ `.agents/AGENTS.md` ra `./AGENTS.md` ở thư mục gốc** và điền `CookBook` cùng trạng thái `Đã thích ứng` để mọi AI Agent tự động nhận diện từ các phiên làm việc sau.

Sau đó, dựa trên dữ liệu thật đã đọc ở Bước 1, Agent cập nhật đồng bộ tất cả các file sau (thay thế toàn bộ `{{...}}` bằng giá trị thật):

| File cần sửa | Nội dung cần tùy biến theo dự án hiện tại |
|---|---|
| `./AGENTS.md` (ở gốc repo) & `.agents/AGENTS.md` | Tạo `./AGENTS.md` ở gốc repo từ `.agents/AGENTS.md` nếu chưa có; cập nhật `CookBook` và đặt `Đã thích ứng` thành `Đã thích ứng`. |
| `.agents/agent_flags.yaml` | Cập nhật `project.name` thành tên dự án thật, đặt `project.adapted: true`, và điều chỉnh các cờ `git` / `checks` / `workflow` nếu dự án có yêu cầu riêng. |
| `.agents/.skill-to-use.md` | Cập nhật tên dự án `CookBook`, đường dẫn thực tế, và bỏ/ghi chú các nhóm không dùng (ví dụ nếu dự án không có Frontend thì ghi rõ). |
| `.agents/coding/coding_agents.md` | Điền **Mục 16 (`Tuỳ chỉnh theo dự án`)**: `CookBook`, `HTML5, CSS3, Vanilla JavaScript (ES6+), Mock JSON + LocalStorage`, `Vanilla JS IIFE module pattern (window.CookBook*), 2 spaces indent, camelCase cho biến/hàm, kebab-case cho CSS classes`, `node -c js/data.js && node -c js/store.js && node -c js/utils.js && node -c js/app.js && node -c js/admin.js`, `Không ghi mã ticket nội bộ, tên AI/skill hoặc WIP/TODO tạm vào comment` theo ngôn ngữ/framework của dự án. |
| `.agents/commit/commit_agents.md` | Cập nhật `CookBook`, danh sách `ui, admin, store, data, styles, docs` từ các module/thư mục thật của repo, `WIP, TEMP, PROJ`, và thay **Mục 3 (Mẫu Commit)** bằng đường dẫn file + ví dụ thật của dự án. |
| `.agents/test/test_agents.md` | Điền đầy đủ bảng YAML ở **Mục 7 (`Tuỳ chỉnh theo dự án`)**: ngôn ngữ/framework, venv/runtime, lệnh cài dependency, lint, typecheck, build, test all, test single, dev server, `.env.example`, coverage, và lưu ý mock/DB đặc thù. |
| `.agents/frontend/frontend_designer.md` | Điền **Mục 0 (`Cấu Hình Frontend`)**: `./ (index.html, admin.html, css/, js/)`, `HTML5, CSS3 (Pastel Design System), Vanilla JS`, `css/style.css (:root variables)`, `Chưa thiết lập (kiểm thử thủ công trên trình duyệt)`, `Kiểm tra syntax JS: node -c js/*.js và test UI qua http://localhost:8080`, `node -c js/data.js && node -c js/store.js && node -c js/utils.js && node -c js/app.js && node -c js/admin.js`. Nếu dự án có bảng màu/font riêng, cập nhật thay cho bảng màu mặc định. *(Nếu dự án thuần Backend/CLI không có UI, ghi rõ trạng thái `Không áp dụng - Dự án không có Frontend` ở đầu file).* |
| `.agents/architecture/architecture_agents.md` | Điền sơ đồ thư mục chính, ranh giới module (API / Service / Data / UI), database đang dùng và quy tắc thêm dependency. |
| `.agents/review/review_agents.md` | Điền checklist review đặc thù cho ngôn ngữ/framework của dự án (ví dụ: check async/await, N+1 query, memory leak, TypeScript strict...). |
| `.agents/security/security_agents.md` | Điền cơ chế xác thực/phân quyền đang dùng (JWT, Session, OAuth2, RBAC...), danh sách file nhạy cảm cần bảo vệ và công cụ audit (`npm audit`, `pip-audit`...). |
| `.agents/debug/debug_agents.md` | Điền vị trí log, cách bật debug mode, healthcheck endpoint và công cụ profiling/inspection của dự án. |
| `.agents/docs/docs_agents.md` | Điền vị trí tài liệu dự án (`README.md`, `docs/`, OpenAPI/Swagger URL, docstring style như Google/NumPy/JSDoc). |
| `.agents/devops/devops_agents.md` | Điền lệnh build, Docker/Compose commands, quy trình CI/CD (`.github/workflows/`) và danh sách biến môi trường bắt buộc. |

---

### Bước 3: Kiểm tra nguyên tắc an toàn khi chỉnh sửa

1. **Không bịa lệnh hoặc đường dẫn**: Mọi lệnh test, lint, build, đường dẫn file ghi vào `.agents/` phải được xác nhận có thật trong repo. Nếu một công cụ chưa được cài (ví dụ chưa có linter hoặc chưa có test suite), ghi rõ `Chưa thiết lập` thay vì bịa lệnh.
2. **Không xóa các quy tắc an toàn cốt lõi**:
   - Giữ nguyên quy tắc không tự ý `git commit` / `git push` khi chưa được yêu cầu, luôn in khối lệnh Git cho người dùng.
   - Giữ nguyên quy tắc cấm `-f` / `--force`, kiểm tra `.gitignore`, không hardcode secret.
   - Giữ nguyên quy tắc không bịa kết quả test, không skip/làm yếu test.
3. **Không làm thay đổi code nghiệp vụ**: Quy trình này chỉ chỉnh sửa `AGENTS.md` và các file trong `.agents/` (trừ khi người dùng yêu cầu thêm).
4. **Hỏi người dùng nếu thiếu thông tin không thể suy ra từ code**: Ví dụ như tên quy ước nhánh, từ khóa bị cấm trong commit, hoặc ngưỡng coverage mong muốn. Chỉ hỏi 1 lượt ngắn gọn kèm đề xuất mặc định.

---

### Bước 4: Xác nhận & Báo cáo hoàn tất thích ứng

Sau khi cập nhật xong các file trong `.agents/`:
1. Chạy kiểm tra nhanh để chắc chắn không còn sót placeholder `{{...}}` ngoài ý muốn trong `.agents/` (trừ các mục cố tình để `Chưa thiết lập`).
2. Báo cáo ngắn gọn cho người dùng:
   - Tech stack & cấu trúc dự án đã phát hiện.
   - Danh sách các file trong `.agents/` đã được cập nhật.
   - Các mục còn `Chưa thiết lập` hoặc cần người dùng xác nhận thêm (nếu có).
   - **Gợi ý skill theo stack (tùy chọn)**: Dựa trên thư viện phát hiện được (ví dụ Next.js, Supabase, Stripe, Docker, FastAPI...), gợi ý các skill tương ứng đã có sẵn trên máy (`~/.agents/skills/`) hoặc từ `VoltAgent/awesome-agent-skills` nếu người dùng muốn bổ sung (không tự ý cài đặt).
