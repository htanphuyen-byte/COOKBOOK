# AGENTS.md: Quy Chuẩn Chung Cho Mọi AI Coding Agent

> **Áp dụng cho dự án**: `CookBook`  
> **Trạng thái thích ứng `.agents/`**: `Đã thích ứng` *(Đổi thành `Đã thích ứng` sau khi chạy `.agents/edit_for_agents.md`)*

Tài liệu này là **điểm vào duy nhất (Single Entry Point)** để mọi AI Agent (Antigravity, Claude Code, Cursor, Windsurf, Copilot, Codex, Gemini CLI...) tuân thủ quy chuẩn kỹ thuật thống nhất và tự động nạp đúng hướng dẫn chuyên biệt trong thư mục `.agents/`.

---

## 1. Đọc Cờ Cấu Hình & Tự Động Thích Ứng Dự Án (Auto-Onboarding)

Ngay khi bắt đầu phiên làm việc trong một repository:
- Đọc nhanh [`.agents/agent_flags.yaml`](./.agents/agent_flags.yaml) để biết các cờ bật/tắt hiện hành của dự án (như `allow_auto_commit`, `allow_auto_push`, `run_tests_before_done`, `check_no_em_en_dash`...).
- Kiểm tra xem file này hoặc các file trong `.agents/` có còn chứa placeholder `{{...}}` hay không.
- **Nếu còn `{{...}}`** (khi `auto_adapt_if_unconfigured: true`), **hoặc khi người dùng nói các câu có ý nghĩa tương tự như** *"chỉnh skill sao cho phù hợp với dự án"*, *"chỉnh các phần hiện có cho đồng bộ với dự án"*, *"đồng bộ `.agents/` theo repo"*: **Đọc và thực hiện ngay [`.agents/edit_for_agents.md`](./.agents/edit_for_agents.md)** để tự động khảo sát codebase hiện tại, đọc các phần cần thiết, cập nhật toàn bộ các thư mục trong `.agents/` và đồng bộ file `AGENTS.md` ở thư mục gốc sao cho hợp lý nhất với dự án.

---

## 2. Thứ Tự Ưu Tiên Khi Có Mâu Thuẫn

1. Yêu cầu trực tiếp của người dùng trong phiên làm việc hiện tại.
2. Hướng dẫn chuyên biệt trong thư mục `.agents/` cho đúng tác vụ đang làm (luôn thắng quy tắc chung).
3. Các quy tắc cốt lõi trong `AGENTS.md` này.

---

## 3. Bảng Định Tuyến Quy Chuẩn Trong `.agents/`

Trước khi thực hiện tác vụ thuộc nhóm nào, Agent **bắt buộc đọc** file quy chuẩn tương ứng:

| Tác vụ | File quy chuẩn bắt buộc đọc |
|---|---|
| **Cấu hình bật/tắt cờ hành vi** | [`.agents/agent_flags.yaml`](./.agents/agent_flags.yaml) |
| **Khởi tạo / đồng bộ `.agents/` theo dự án** | [`.agents/edit_for_agents.md`](./.agents/edit_for_agents.md) |
| **Tra cứu tổng quan skills & công thức phối hợp** | [`.agents/.skill-to-use.md`](./.agents/.skill-to-use.md) |
| **Viết code, refactor, thêm tính năng** | [`.agents/coding/coding_agents.md`](./.agents/coding/coding_agents.md) |
| **Thiết kế & phát triển giao diện (Frontend / UI / UX)** | [`.agents/frontend/frontend_designer.md`](./.agents/frontend/frontend_designer.md) |
| **Kiểm thử, chạy lint/typecheck & báo cáo QA** | [`.agents/test/test_agents.md`](./.agents/test/test_agents.md) |
| **Tạo / đề xuất lệnh Git commit & push** | [`.agents/commit/commit_agents.md`](./.agents/commit/commit_agents.md) |
| **Thiết kế kiến trúc, API, Database, thêm dependency** | [`.agents/architecture/architecture_agents.md`](./.agents/architecture/architecture_agents.md) |
| **Code Review & kiểm tra Pull Request** | [`.agents/review/review_agents.md`](./.agents/review/review_agents.md) |
| **Bảo mật, phân quyền, xử lý dữ liệu nhạy cảm** | [`.agents/security/security_agents.md`](./.agents/security/security_agents.md) |
| **Điều tra & sửa lỗi (Debug / Incident)** | [`.agents/debug/debug_agents.md`](./.agents/debug/debug_agents.md) |
| **Viết & cập nhật tài liệu (README, API docs)** | [`.agents/docs/docs_agents.md`](./.agents/docs/docs_agents.md) |
| **Build, Docker, CI/CD & vận hành môi trường** | [`.agents/devops/devops_agents.md`](./.agents/devops/devops_agents.md) |

---

## 4. Nguyên Tắc Cốt Lõi Luôn Áp Dụng (Core Guardrails)

1. **Đọc trước, sửa sau**: Luôn đọc file và tìm kiếm hàm/pattern sẵn có trước khi viết mới; giữ diff nhỏ gọn đúng phạm vi yêu cầu.
2. **Kiểm chứng bằng lệnh thật**: Không tuyên bố "xong" khi chưa chạy kiểm tra (test, lint, typecheck, build) của dự án; báo cáo trung thực kết quả thật, không skip hoặc làm yếu test.
3. **Comment code sạch**: Chỉ giải thích *vì sao*, không lặp lại *cái gì*; tuyệt đối không ghi mã ticket nội bộ hay tên AI skill/agent vào comment hoặc commit message.
4. **An toàn Git**:
   - Mặc định **không tự ý `git commit` hoặc `git push`** trừ khi người dùng yêu cầu rõ ràng; luôn in đầy đủ khối lệnh `git add <file>`, `git commit -m "..."` và `git push` trong phản hồi (ngay cả khi đã được phép tự chạy).
   - Kiểm tra `.gitignore` trước; tuyệt đối không dùng `-f` / `--force` hay `--no-verify` khi chưa có xác nhận rõ ràng.
5. **Bảo mật**: Không hardcode hoặc in lộ API key, mật khẩu, token, file `.env`; luôn validate dữ liệu ở biên hệ thống và kiểm tra phân quyền ở server.
6. **Chống AI-Slop (UI/Text)**: Không dùng ký tự em-dash (`\u2014`) hoặc en-dash (`\u2013`) trong UI, code, comment hay phản hồi; dùng `-` hoặc `:`.
7. **Giao tiếp trung thực**: Trả lời cùng ngôn ngữ với người dùng, ngắn gọn, nêu rõ file đã sửa, lệnh đã chạy và những gì chưa kiểm tra được.
