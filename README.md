# CookBook - Website Chia Sẻ Công Thức Nấu Ăn

**CookBook** là ứng dụng web chia sẻ công thức nấu ăn có giao diện tông màu **Pastel** ấm cúng, sử dụng **HTML5, CSS3, Vanilla JavaScript** ở Frontend và **Python + SQLite (`cookbook.db`)** ở Backend (không cần cài thêm bất kỳ thư viện ngoài nào).

---

## 1. Tính năng nổi bật

### Dành cho Người dùng (`index.html`)
- **Trang chủ:** Banner giới thiệu, khu vực Món ăn nổi bật, Công thức mới nhất, Món ăn phổ biến.
- **Tìm kiếm & Lọc kết hợp:** Tìm theo tên món/nguyên liệu, lọc theo Danh mục, Thời gian nấu (`< 15 phút`, `15 - 30 phút`, `> 30 phút`) và Độ khó (`Dễ`, `Trung bình`, `Khó`).
- **Xem chi tiết công thức:** Hình ảnh, khẩu phần, thời gian nấu, checklist nguyên liệu, các bước chế biến chi tiết.
- **Tài khoản & Cá nhân:** Đăng ký, đăng nhập, đăng xuất và cập nhật hồ sơ cá nhân.
- **Yêu thích:** Thả tim trực tiếp trên thẻ món hoặc trang chi tiết, xem lại trong **Đã lưu**.
- **Bình luận & Đánh giá:** Viết nhận xét và chấm điểm từ 1 đến 5 sao.
- **Đăng công thức:** Tải ảnh từ máy (preview trực tiếp) hoặc dán link ảnh, chỉnh sửa và xóa công thức của mình.

### Dành cho Quản trị viên (`admin.html`)
- **Thống kê tổng quan:** Tổng người dùng, món ăn, lượt yêu thích, bình luận.
- **Duyệt công thức:** Nhấn vào món ăn hoặc nút **Xem** để kiểm tra toàn bộ nguyên liệu và các bước trước khi **Duyệt** hoặc **Từ chối**.
- **Quản lý món ăn & danh mục:** Thêm, sửa, xóa trực tiếp (dữ liệu lưu vào SQLite).
- **Quản lý người dùng:** Xem danh sách tài khoản, khóa hoặc mở khóa tài khoản thành viên.
- **Quản lý bình luận:** Xem và xóa bình luận không phù hợp.

---

## 2. Yêu cầu trước khi chạy

- Chỉ cần máy tính có cài **Python 3** (bản 3.8 trở lên).
- Không cần `pip install`, không cần cài `npm` hay cơ sở dữ liệu rời (SQLite đã tích hợp sẵn trong Python).
- *(Tùy chọn)* **Node.js** nếu bạn muốn chạy thêm bài test cho file `js/utils.js`.

Kiểm tra nhanh Python đã cài chưa:
```bash
python --version
```
*(Trên macOS/Linux nếu lệnh `python` không nhận thì dùng `python3 --version`)*

---

## 3. Hướng dẫn chạy ứng dụng ở máy cá nhân (Local)

### Bước 1: Tải mã nguồn về máy
```bash
git clone https://github.com/htanphuyen-byte/COOKBOOK.git
cd COOKBOOK
```

### Bước 2: Khởi động server (tự động tạo database `cookbook.db`)
Chạy lệnh sau tại thư mục gốc `COOKBOOK`:
```bash
python server.py
```
*(Trên macOS/Linux nếu cần thì chạy: `python3 server.py`)*

Khi thấy màn hình hiện dòng sau là thành công:
```text
CookBook SQLite Server running at http://localhost:8080
Database file: ...\cookbook.db
```
> **Lưu ý:** Giữ cửa sổ terminal này đang mở trong lúc sử dụng web. Nhấn `Ctrl + C` nếu muốn tắt server.

### Bước 3: Mở trên trình duyệt
- **Trang người dùng:** http://localhost:8080/index.html
- **Trang Quản trị (Admin):** http://localhost:8080/admin.html

---

## 4. Tài khoản mặc định (có sẵn trong Database)

| Vai trò | Họ và tên | Tên đăng nhập / Email | Mật khẩu |
|---|---|---|---|
| **Admin** | Nguyễn Phương Anh | `admin` (hoặc `admin@cookbook.vn`) | `123456` |
| **Khách hàng** | Đặng Hồng Tân | `danghongtan` (hoặc `danghongtan@cookbook.vn`) | `123456` |
| **Khách hàng** | Nguyễn Thị Huyền Như | `huyennhu` (hoặc `nguyenthihuyennhu@cookbook.vn`) | `123456` |

> Bạn cũng có thể bấm nút **Đăng nhập nhanh** có sẵn ngay trong cửa sổ đăng nhập để vào nhanh mà không cần gõ tay.

---

## 5. Cách chạy bộ kiểm thử tự động (Test Cases)

Dự án có sẵn **16 bài test Backend/API + SQLite** (`tests/test_cookbook.py`) và **5 nhóm unit test tiện ích Frontend** (`tests/test_utils.js`). Bộ test chạy trên database tạm nên **không ảnh hưởng đến dữ liệu thật** trong `cookbook.db`.

Chạy toàn bộ test Backend & API:
```bash
python -m unittest discover -s tests -v
```

Chạy unit test Frontend (`js/utils.js`):
```bash
node tests/test_utils.js
```

---

## 6. Cấu trúc thư mục dự án

```text
COOKBOOK/
├── server.py              # Backend Python (HTTP Server + REST API + SQLite)
├── cookbook.db            # File Database SQLite (tự tạo khi chạy server.py)
├── index.html             # Trang người dùng
├── admin.html             # Trang Quản trị viên
├── css/
│   ├── style.css          # Giao diện & bảng màu Pastel cho người dùng
│   └── admin.css          # Giao diện Sidebar & bảng dữ liệu Admin
├── js/
│   ├── data.js            # Dữ liệu mẫu (dùng dự phòng nếu mở file tĩnh)
│   ├── store.js           # Tầng gọi REST API & giữ cache phía Frontend
│   ├── utils.js           # Hàm tiện ích (Escape XSS, Toast, Sao đánh giá, SVG fallback)
│   ├── app.js             # Logic giao diện người dùng
│   └── admin.js           # Logic giao diện Quản trị viên
└── tests/
    ├── test_cookbook.py   # 16 test case tích hợp API & SQLite
    └── test_utils.js      # Unit test cho js/utils.js
```

---

## 7. Xử lý lỗi thường gặp

- **Lỗi cổng `8080` đang được sử dụng:** Tắt cửa sổ terminal cũ đang chạy `server.py`, hoặc đổi biến `PORT = 8080` ở đầu file `server.py` sang cổng khác (ví dụ `8081`).
- **Trình duyệt vẫn hiện giao diện/JS cũ:** Nhấn **`Ctrl + F5`** (Windows) hoặc **`Cmd + Shift + R`** (macOS) để tải lại sạch cache.
- **Muốn reset dữ liệu về mặc định ban đầu:** Đăng nhập trang Admin -> bấm nút **Reset dữ liệu mẫu** ở góc dưới bên trái (hoặc xóa file `cookbook.db` rồi chạy lại `python server.py`).
