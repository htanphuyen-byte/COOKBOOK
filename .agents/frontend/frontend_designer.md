---
name: frontend-designer
description: Quy chuẩn thiết kế và phát triển giao diện Frontend bắt buộc cho mọi AI Agent trong dự án CookBook. Tự động kích hoạt các nguyên tắc Anti-Slop (và skill design-taste-frontend / gpt-taste / generative_ui nếu có trên máy), đồng thời phối hợp bộ quy tắc nội bộ (.agents/coding, .agents/test, .agents/commit) mỗi khi thực hiện tác vụ UI/UX, HTML, CSS, JavaScript, React/Vue/Next hoặc kiểm thử giao diện.
---

# FRONTEND_DESIGNER.md: Quy Chuẩn Thiết Kế & Phát Triển Giao Diện (Frontend Agent Skill)

Tài liệu này định nghĩa quy trình bắt buộc dành cho mọi AI Agent khi xây dựng mới, chỉnh sửa, nâng cấp (redesign), hoặc sửa lỗi giao diện người dùng (`./ (index.html, admin.html, css/, js/)`) trong dự án **CookBook**.

Mục tiêu cốt lõi: **Mọi giao diện tạo ra phải đạt chuẩn thẩm mỹ sản phẩm thực thụ (Anti-Slop), đồng bộ tuyệt đối với hệ thống Design Tokens của dự án, và vượt qua 100% bộ kiểm thử giao diện.**

> **Lưu ý thích ứng dự án**: Nếu các mục `{{...}}` bên dưới chưa được điền, hãy chạy quy trình trong `.agents/edit_for_agents.md` để tự động cập nhật stack Frontend, đường dẫn CSS/Design Tokens và lệnh test theo đúng repo hiện tại.

---

## 0. Cấu Hình Frontend Theo Dự Án (`CookBook`)

```yaml
Thư mục Frontend   : ./ (index.html, admin.html, css/, js/)
Stack / Framework  : HTML5, CSS3 (Pastel Design System), Vanilla JS
File Design Tokens : css/style.css (:root variables)
Thư mục Test UI    : Chưa thiết lập (kiểm thử thủ công trên trình duyệt)
Lệnh chạy Test UI  : Kiểm tra syntax JS: node -c js/*.js và test UI qua http://localhost:8080
Lệnh Build / Lint  : node -c js/data.js && node -c js/store.js && node -c js/utils.js && node -c js/app.js && node -c js/admin.js
```

---

## 1. Cơ Chế Kích Hoạt & Phối Hợp Các Skill (Mandatory Skill Pipeline)

Bất cứ khi nào người dùng yêu cầu thực hiện tác vụ liên quan đến **Frontend / UI / UX / HTML / CSS / JS / Component**, Agent phải phối hợp theo trình tự sau trước khi viết dòng code đầu tiên:

### 1.1. Skill Lõi (Nếu có trên môi trường Agent): `design-taste-frontend`
- **Vị trí tham khảo**: `~/.gemini/config/skills/design-taste-frontend/SKILL.md` *(nếu môi trường có cài đặt; nếu không, áp dụng trực tiếp các nguyên tắc ở mục 3 và 4 bên dưới)*.
- **Hành động bắt buộc**:
  1. Kiểm tra hệ thống biến CSS / Design Tokens hiện có của dự án (`css/style.css (:root variables)`), cấu trúc layout và các component liên quan (**Audit Before Touching Code**).
  2. Xác định ngắn gọn định hướng giao diện (**Design Read**: 1-2 câu) và cân chỉnh 3 thông số:
     - `DESIGN_VARIANCE: 6` (Bố cục có điểm nhấn, bất đối xứng có chủ đích, tránh chia 3 cột đều vô hồn).
     - `MOTION_INTENSITY: 4` (Chuyển động mượt mà bằng `cubic-bezier(0.22, 1, 0.36, 1)` và luôn bọc trong `@media (prefers-reduced-motion: reduce)`).
     - `VISUAL_DENSITY: 4 - 6` (Tách biệt rõ giữa vùng giới thiệu thoáng đãng và vùng Workspace/Dashboard mật độ thông tin cao).
  3. Kiểm tra toàn bộ chất lượng hiển thị trước khi bàn giao code (Pre-Flight Check).

### 1.2. Các Skill Thiết Kế & Hiển Thị Bổ Trợ (Kích hoạt theo ngữ cảnh nếu có)
- **`gpt-taste`**: Áp dụng **Gapless Bento Grid** (`grid-auto-flow: dense`), **Hero 2-3 Line Rule** (tiêu đề không xuống quá 3 dòng), **Button Contrast** (độ tương phản chữ và nền nút rõ nét) và **Hover Physics** tinh tế. Luôn giữ nguyên bộ font của dự án.
- **`generative_ui`**: Kích hoạt khi người dùng yêu cầu dựng biểu đồ trực quan, widget tương tác độc lập hoặc bản phác thảo kiến trúc giao diện.

### 1.3. Phối Hợp Với Bộ Quy Chuẩn Nội Bộ (`.agents/`) - Nguyên Tắc 1 Rule = 1 Owner
1. **Quy trình viết code (`.agents/coding/coding_agents.md`)**: Đọc file hiện có trước khi sửa; tái sử dụng class/token/hàm sẵn có; không tự ý cài thêm thư viện ngoài khi stack hiện tại đã đáp ứng.
2. **Quy trình kiểm thử (`.agents/test/test_agents.md`)**: Viết/cập nhật test trong `Chưa thiết lập (kiểm thử thủ công trên trình duyệt)` và báo cáo theo mẫu `## Kết quả kiểm thử`.
3. **Quy chuẩn Git Commit (`.agents/commit/commit_agents.md`)**: Tuân thủ quy tắc commit/push và cờ trong `.agents/agent_flags.yaml`.

---

## 2. Hệ Thống Design System (Mặc Định Tham Chiếu - Tự Động Ghi Đè Theo Dự Án)

> Nếu dự án đã có Design System riêng (Tailwind config, CSS variables, MUI/Chakra/Shadcn theme...), **ưu tiên 100% Design Tokens của dự án**. Nếu dự án chưa có quy chuẩn màu sắc/typography, áp dụng bộ chuẩn **Pure White & Slate** mặc định dưới đây:

### 2.1. Bảng Màu Chuẩn Mặc Định (Pure White & Slate Palette)
| Nhóm | Biến CSS | Mã màu | Mục đích sử dụng |
|---|---|---|---|
| **Nền (Backgrounds)** | `--bg-page` | `#FFFFFF` | Nền trang chính, Card danh sách, thanh Card Toolbar |
| | `--bg-subtle` | `#F8FAFC` | Nền ô tìm kiếm, dropdown bộ lọc, dòng bảng khi hover |
| | `--bg-surface-hover` | `#F1F5F9` | Nền chip đếm số lượng, hover nút phụ |
| **Chữ (Typography)** | `--text-primary` | `#0F172A` | Tiêu đề chính, tên tệp tin, nhãn thao tác, nút phân trang active |
| | `--text-secondary` | `#475569` | Mô tả phụ, chữ nút hành động, nhãn cột bảng (`#64748B`) |
| | `--text-muted` | `#94A3B8` | Mã định danh `#id`, thời gian, placeholder |
| **Thương hiệu (Brand)** | `--color-primary` | `#4F46E5` | Nút CTA chính, icon active điều hướng |
| | `--color-primary-hover` | `#4338CA` | Trạng thái hover của nút/liên kết thương hiệu |
| **Trạng thái** | `--color-success` | `#10B981` | Hoàn tất / Thành công (nền `#ECFDF5`, viền `#A7F3D0`, chữ `#065F46`) |
| | `--color-warning` | `#F59E0B` | Đang xử lý / Cảnh báo (nền `#FFFBEB`, viền `#FDE68A`, chữ `#92400E`) |
| | `--color-error` | `#EF4444` | Thất bại / Nút xóa (nền `#FFF1F2`, viền `#FECDD3`, chữ `#E11D48`) |
| **Đường viền (Borders)** | `--border-light` | `#E2E8F0` | Viền mảnh `1px solid` cho Card, Table, Toolbar, Inputs |
| | `--border-focus` | `#6366F1` | Viền khi focus ô input/select (`rgba(99, 102, 241, 0.12)`) |

### 2.2. Typography & Quy Tắc Hiển Thị Số Liệu
- **Font chữ giao diện (`--font-sans`)**: `'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif` (hoặc font chính của dự án).
- **Font chữ kỹ thuật & số liệu (`--font-mono`)**: `'JetBrains Mono', monospace`.
- **Quy tắc bắt buộc cho con số**: Mọi thông số kỹ thuật, giá tiền, dung lượng, số lượng, bộ đếm thời gian phải dùng `--font-mono` hoặc đặt `font-variant-numeric: tabular-nums` để các chữ số thẳng hàng.

### 2.3. Bo Góc, Đổ Bóng & Bảng Dữ Liệu
- **Bo góc**: `--radius-sm` (`6px`), `--radius-md` (`10px`), `--radius-lg` (`16px`), `--radius-xl` (`24px`), `--radius-full` (`9999px`).
- **Đổ bóng**: Dùng bóng nhẹ kết hợp viền `1px solid var(--border-light)`, không dùng bóng đen đậm nặng nề.
- **Bảng dữ liệu & Card**: Card nền trắng `#FFFFFF`, viền `1px solid #E2E8F0`, tiêu đề cột `thead` nền `#FAFAFA` chữ `#64748B`, hàng bảng hover `#F8FAFC`, nút hành động rõ ràng có trạng thái hover/focus.

---

## 3. Các Quy Tắc Anti-Slop Bắt Buộc

1. **Cấm tuyệt đối ký tự Em-Dash & En-Dash (`\u2014`, `\u2013`)**:
   - Không dùng dấu gạch ngang dài (`\u2014` hoặc `\u2013`) trong HTML, CSS, comment JS/TS, chuỗi thông báo UI hay nội dung trả lời người dùng. Luôn dùng dấu gạch nối chuẩn `-` hoặc dấu hai chấm `:`.
2. **Tránh lỗi thiết kế AI điển hình**:
   - Không dùng gradient tím/hồng vô nghĩa, không dùng emoji làm icon giao diện chính, không lồng card trong card nhiều lớp dư thừa, không căn giữa tiêu đề mù quáng khi bố cục cần căn trái.
3. **Bố cục Bento & Card có điểm nhấn**:
   - Dùng lưới có chủ đích; mỗi Card tối đa 3-4 nhóm dữ liệu, khoảng đệm trong tối thiểu `24px - 32px`, không để chữ sát mép viền.
4. **Tiết chế nhãn Eyebrow & Nút CTA**:
   - Mỗi section chỉ dùng tối đa **1 nhãn Eyebrow**.
   - Nhãn trên nút bấm (Button / CTA) và Segmented Toggle luôn nằm gọn trên **1 dòng** (`white-space: nowrap`), có đầy đủ trạng thái `:hover`, `:focus-visible`, `:active` và `:disabled`.
5. **Tương thích Đa thiết bị & Trợ năng (Responsive & Accessibility)**:
   - Mọi lưới nhiều cột phải thu gọn gọn gàng ở màn hình `< 1024px` và `< 768px` mà không gây tràn ngang (`overflow-x`).
   - Luôn có `@media (prefers-reduced-motion: reduce)` để tắt hiệu ứng chuyển động cho người dùng nhạy cảm.

---

## 4. Quy Trình Kiểm Chứng Giao Diện Trước Khi Báo Cáo Hoàn Tất

1. **Chạy Test Suite Frontend**: Chạy lệnh kiểm thử thực tế của dự án (`Kiểm tra syntax JS: node -c js/*.js và test UI qua http://localhost:8080`, `node -c js/data.js && node -c js/store.js && node -c js/utils.js && node -c js/app.js && node -c js/admin.js`).
2. **Quét Kiểm Tra 0 Ký Tự Em-Dash / En-Dash** trên thư mục Frontend vừa sửa (điều chỉnh đường dẫn theo `./ (index.html, admin.html, css/, js/)`):
   ```powershell
   python -c "import pathlib; root = pathlib.Path('.'); exts = {'.html','.css','.js','.jsx','.ts','.tsx','.vue','.svelte'}; bad = [str(f) for f in root.rglob('*') if f.is_file() and 'node_modules' not in f.parts and f.suffix in exts and ('\u2014' in f.read_text(encoding='utf-8', errors='ignore') or '\u2013' in f.read_text(encoding='utf-8', errors='ignore'))]; print('VIOLATIONS:', len(bad), bad)"
   ```
   Kết quả bắt buộc phải là `VIOLATIONS: 0 []`.
3. **Báo Cáo Kết Quả & Đề Xuất Lệnh Commit**:
   - Trình bày ngắn gọn **Design Read** và thông số Dials đã áp dụng.
   - Xuất bảng `## Kết quả kiểm thử` theo `.agents/test/test_agents.md`.
   - Xuất khối lệnh `git add`, `git commit`, `git push` theo `.agents/commit/commit_agents.md`.
