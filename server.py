"""
server.py
Backend nhẹ dùng Python stdlib (ThreadingHTTPServer + SQLite3) cho CookBook.
- Phục vụ file tĩnh (index.html, admin.html, css/, js/)
- Lưu trữ toàn bộ dữ liệu vào SQLite Database (cookbook.db)
"""

import json
import os
import sqlite3
import time
import random
import string
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, quote

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "cookbook.db")
PORT = 8080


def now_iso():
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def gen_id(prefix):
    rand = "".join(random.choices(string.ascii_lowercase + string.digits, k=5))
    return f"{prefix}_{int(time.time() * 1000)}_{rand}"


def get_conn():
    conn = sqlite3.connect(DB_PATH)
    # Trả kết quả SQL dạng dict-like để truy cập theo tên cột (vd: row["name"])
    conn.row_factory = sqlite3.Row
    # Bật kiểm tra khóa ngoại để đảm bảo tính toàn vẹn dữ liệu giữa các bảng
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db(force_reset=False):
    if force_reset and os.path.exists(DB_PATH):
        os.remove(DB_PATH)

    conn = get_conn()
    cur = conn.cursor()

    # Tạo 5 bảng chính; nguyên liệu & các bước lưu dạng chuỗi JSON trong recipes
    cur.executescript(
        """
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'user',
            status TEXT NOT NULL DEFAULT 'active',
            avatar TEXT DEFAULT '',
            bio TEXT DEFAULT '',
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS categories (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            icon TEXT NOT NULL DEFAULT '🍽️',
            description TEXT DEFAULT ''
        );

        CREATE TABLE IF NOT EXISTS recipes (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            category_id TEXT NOT NULL,
            cook_time INTEGER NOT NULL,
            servings INTEGER NOT NULL,
            difficulty TEXT NOT NULL,
            image TEXT DEFAULT '',
            description TEXT DEFAULT '',
            ingredients_json TEXT NOT NULL,
            steps_json TEXT NOT NULL,
            author_id TEXT NOT NULL,
            author_name TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'pending',
            featured INTEGER NOT NULL DEFAULT 0,
            views INTEGER NOT NULL DEFAULT 0,
            likes_count INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS favorites (
            user_id TEXT NOT NULL,
            recipe_id TEXT NOT NULL,
            created_at TEXT NOT NULL,
            PRIMARY KEY (user_id, recipe_id)
        );

        CREATE TABLE IF NOT EXISTS comments (
            id TEXT PRIMARY KEY,
            recipe_id TEXT NOT NULL,
            user_id TEXT NOT NULL,
            user_name TEXT NOT NULL,
            user_avatar TEXT DEFAULT '',
            rating INTEGER NOT NULL,
            content TEXT NOT NULL,
            created_at TEXT NOT NULL
        );
        """
    )

    user_count = cur.execute("SELECT COUNT(*) FROM users").fetchone()[0]
    if user_count == 0:
        seed_db(conn)

    conn.commit()
    conn.close()


def seed_db(conn):
    cur = conn.cursor()

    categories = [
        ("cat_1", "Món Chính", "🍲", "Các món mặn đậm đà cho bữa cơm gia đình"),
        ("cat_2", "Ăn Sáng", "🥐", "Bữa sáng nhanh gọn, đầy đủ năng lượng"),
        ("cat_3", "Khai Vị & Salad", "🥗", "Món nhẹ thanh mát, kích thích vị giác"),
        ("cat_4", "Tráng Miệng", "🍰", "Bánh ngọt, chè và các món tráng miệng"),
        ("cat_5", "Đồ Uống", "🧋", "Trà trái cây, sinh tố và thức uống giải nhiệt"),
        ("cat_6", "Món Chay", "🥬", "Thanh đạm, tốt cho sức khỏe"),
    ]
    cur.executemany(
        "INSERT INTO categories (id, name, icon, description) VALUES (?, ?, ?, ?)",
        categories,
    )

    # Đúng 3 tài khoản theo yêu cầu:
    # Admin: Nguyễn Phương Anh (admin / 123456)
    # Khách hàng: Đặng Hồng Tân & Nguyễn Thị Huyền Như
    users = [
        (
            "user_admin",
            "Nguyễn Phương Anh",
            "admin",
            "admin@cookbook.vn",
            "123456",
            "admin",
            "active",
            "https://ui-avatars.com/api/?name=Nguyen+Phuong+Anh&background=FFB5A7&color=3D405B&bold=true",
            "Quản trị viên hệ thống CookBook.",
            "2026-01-05T08:00:00Z",
        ),
        (
            "user_1",
            "Đặng Hồng Tân",
            "danghongtan",
            "danghongtan@cookbook.vn",
            "123456",
            "user",
            "active",
            "https://ui-avatars.com/api/?name=Dang+Hong+Tan&background=B7E4C7&color=3D405B&bold=true",
            "Đam mê nấu ăn và khám phá ẩm thực Việt.",
            "2026-02-12T10:30:00Z",
        ),
        (
            "user_2",
            "Nguyễn Thị Huyền Như",
            "huyennhu",
            "nguyenthihuyennhu@cookbook.vn",
            "123456",
            "user",
            "active",
            "https://ui-avatars.com/api/?name=Huyen+Nhu&background=FFF3B0&color=3D405B&bold=true",
            "Yêu thích các món bánh ngọt, salad và đồ uống healthy.",
            "2026-03-01T14:15:00Z",
        ),
    ]
    cur.executemany(
        """INSERT INTO users (id, name, username, email, password, role, status, avatar, bio, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        users,
    )

    recipes = [
        (
            "rec_1", "Phở Bò Tái Nạm Truyền Thống", "cat_1", 45, 4, "Khó",
            "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=80",
            "Nước dùng thanh ngọt từ xương ống ninh cùng thảo mộc thơm lừng, ăn kèm thịt bò tái mềm và bánh phở dai ngon.",
            json.dumps(["1 kg xương ống bò", "500g thịt thăn bò (thái mỏng)", "400g nạm bò", "1 kg bánh phở tươi", "2 củ hành tây, 1 nhánh gừng nướng", "Gia vị nấu phở: quế, hồi, thảo quả, hạt mùi", "Hành lá, rau mùi, chanh, ớt tươi"], ensure_ascii=False),
            json.dumps(["Rửa sạch xương ống bò, chần qua nước sôi 5 phút với gừng để khử mùi hôi, sau đó rửa lại nước lạnh.", "Nướng thơm hành tây, gừng và rang sơ quế, hồi, thảo quả, hạt mùi rồi cho vào túi lọc.", "Hầm xương với 3 lít nước ở lửa nhỏ trong 2-3 tiếng, thường xuyên hớt bọt để nước dùng trong.", "Cho nạm bò và túi thảo mộc vào nồi nước dùng ninh thêm 45 phút, nêm nước mắm, muối, đường phèn vừa ăn.", "Trụng bánh phở qua nước sôi, xếp ra tô cùng thịt nạm thái lát, thịt bò tái, hành lá và chan nước dùng nóng hổi."], ensure_ascii=False),
            "user_admin", "Nguyễn Phương Anh", "approved", 1, 1540, 128, "2026-03-01T08:00:00Z"
        ),
        (
            "rec_2", "Bánh Mì Trứng Ốp La Bơ Tỏi", "cat_2", 10, 2, "Dễ",
            "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=800&q=80",
            "Bữa sáng siêu nhanh chỉ 10 phút với bánh mì giòn rụm phết bơ tỏi thơm béo và trứng ốp la lòng đào.",
            json.dumps(["2 ổ bánh mì giòn (hoặc 4 lát bánh mì sandwich dày)", "2 quả trứng gà ta", "20g bơ lạt để mềm", "2 tép tỏi băm nhuyễn", "1 ít ngò rí thái nhỏ, muối tiêu, tương ớt"], ensure_ascii=False),
            json.dumps(["Trộn đều bơ lạt mềm với tỏi băm, chút muối và ngò rí thái nhỏ.", "Phết hỗn hợp bơ tỏi lên mặt bánh mì, đem áp chảo hoặc nướng 3 phút ở 180 độ C đến khi vàng giòn.", "Đun nóng chảo chống dính với chút dầu, đập trứng vào chiên lửa vừa đến khi lòng trắng chín, lòng đỏ còn dẻo.", "Đặt trứng lên bánh mì nướng, rắc thêm tiêu xay và thưởng thức ngay khi còn nóng."], ensure_ascii=False),
            "user_1", "Đặng Hồng Tân", "approved", 1, 980, 95, "2026-03-05T07:30:00Z"
        ),
        (
            "rec_3", "Salad Ức Gà Áp Chảo Sốt Mè Rang", "cat_3", 20, 2, "Dễ",
            "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
            "Món salad healthy ít calo nhưng giàu đạm, ức gà mềm mọng kết hợp rau củ tươi mát và sốt mè rang béo ngậy.",
            json.dumps(["250g ức gà phi lê", "100g xà lách Romaine & rau mầm", "10 quả cà chua bi, 1/2 quả bơ", "1/2 củ hành tây tím thái mỏng", "3 thìa canh sốt mè rang", "1 thìa dầu oliu, muối, tiêu, bột tỏi"], ensure_ascii=False),
            json.dumps(["Ướp ức gà với dầu oliu, muối, tiêu và bột tỏi trong 10 phút cho thấm vị.", "Làm nóng chảo, áp chảo ức gà mỗi mặt khoảng 4-5 phút đến khi chín vàng đều, để nghỉ 3 phút rồi thái lát.", "Rửa sạch các loại rau, để ráo nước. Cà chua bi cắt đôi, bơ cắt miếng vừa ăn.", "Xếp rau củ và ức gà ra đĩa, rưới đều sốt mè rang lên trên và trộn nhẹ trước khi dùng."], ensure_ascii=False),
            "user_2", "Nguyễn Thị Huyền Như", "approved", 0, 1120, 110, "2026-03-08T11:20:00Z"
        ),
        (
            "rec_4", "Bánh Tiramisu Matcha Mềm Mịn", "cat_4", 35, 6, "Trung bình",
            "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=800&q=80",
            "Sự kết hợp tinh tế giữa kem phô mai Mascarpone béo nhẹ, bánh Ladyfinger thơm lừng và vị trà xanh Matcha thanh mát.",
            json.dumps(["250g phô mai Mascarpone", "200ml whipping cream lạnh", "60g đường bột", "15g bột Matcha Nhật nguyên chất", "1 gói bánh sampa (Ladyfingers)", "120ml sữa tươi không đường"], ensure_ascii=False),
            json.dumps(["Hòa tan 10g bột Matcha với 120ml sữa tươi ấm để làm nước nhúng bánh.", "Đánh bông whipping cream với đường bột đến khi tạo chóp mềm.", "Đánh nhẹ Mascarpone cho mịn rồi trộn nhẹ nhàng (fold) với phần kem tươi đã đánh.", "Nhúng nhanh bánh sampa qua sữa Matcha rồi xếp lớp dưới đáy hộp, phủ một lớp kem lên trên. Lặp lại 2 lớp.", "Bọc kín, để ngăn mát tủ lạnh ít nhất 4 tiếng. Rắc phần bột Matcha còn lại lên mặt bánh trước khi thưởng thức."], ensure_ascii=False),
            "user_2", "Nguyễn Thị Huyền Như", "approved", 1, 1340, 142, "2026-03-11T15:45:00Z"
        ),
        (
            "rec_5", "Cơm Tấm Sườn Nướng Mật Ong", "cat_1", 40, 3, "Trung bình",
            "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80",
            "Miếng sườn cốt lết ướp mật ong, sả, ngũ vị hương nướng xém cạnh thơm phức, ăn cùng cơm tấm dẻo và nước mắm chua ngọt.",
            json.dumps(["500g sườn cốt lết heo", "2 chén gạo tấm", "2 thìa mật ong, 2 thìa nước mắm, 1 thìa dầu hào", "2 cây sả băm, 3 tép tỏi băm, 1 củ hành tím băm", "Đồ chua (cà rốt, củ cải), dưa leo, mỡ hành"], ensure_ascii=False),
            json.dumps(["Dùng búa dần nhẹ miếng sườn cho mềm. Trộn đều sườn với mật ong, nước mắm, dầu hào, sả, hành tỏi băm, ướp ít nhất 1 tiếng.", "Vo sạch gạo tấm, nấu chín vừa nước để hạt cơm tơi dẻo.", "Nướng sườn bằng nồi chiên không dầu ở 180 độ C trong 15-18 phút (trở mặt giữa giờ và phết thêm nước ướp).", "Làm mỡ hành bằng cách đun nóng dầu ăn rồi đổ vào chén hành lá cắt nhỏ.", "Xới cơm ra đĩa, xếp sườn nướng, đồ chua, dưa leo, rưới mỡ hành và dùng kèm nước mắm tỏi ớt."], ensure_ascii=False),
            "user_admin", "Nguyễn Phương Anh", "approved", 0, 1620, 156, "2026-03-14T12:00:00Z"
        ),
        (
            "rec_6", "Trà Đào Cam Sả Giải Nhiệt", "cat_5", 12, 2, "Dễ",
            "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=80",
            "Thức uống quốc dân mát lạnh với hương trà đen dịu nhẹ, vị ngọt thanh từ đào ngâm, cam vàng và sả thơm.",
            json.dumps(["2 túi lọc trà đen hoặc trà đào", "2 cây sả tươi đập dập", "1 quả cam vàng (vắt lấy nửa quả, nửa quả cắt lát)", "4-6 miếng đào hộp + 40ml nước siro đào", "30ml nước đường, đá viên"], ensure_ascii=False),
            json.dumps(["Đun sôi 250ml nước với sả đập dập trong 3 phút để lấy hương thơm, sau đó tắt bếp.", "Cho túi trà vào ngâm trong nước sả nóng khoảng 4 phút rồi vớt bỏ túi trà, để nguội.", "Cho trà sả, nước cốt cam, siro đào, nước đường vào bình lắc cùng đá viên, lắc đều 10 giây.", "Rót ra ly, trang trí thêm lát cam vàng, miếng đào ngâm và nhánh sả."], ensure_ascii=False),
            "user_2", "Nguyễn Thị Huyền Như", "approved", 1, 890, 84, "2026-03-16T14:10:00Z"
        ),
        (
            "rec_7", "Đậu Hũ Non Sốt Nấm Đông Cô Chay", "cat_6", 20, 3, "Dễ",
            "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80",
            "Món chay thanh đạm mà đưa cơm vô cùng với đậu hũ non mềm tan quyện cùng nước sốt nấm đông cô sánh bóng.",
            json.dumps(["2 hộp đậu hũ non", "100g nấm đông cô tươi (hoặc nấm hương)", "1/2 củ cà rốt tỉa hoa, 50g đậu Hà Lan", "2 thìa nước tương, 1 thìa dầu hào chay, 1 thìa bột năng", "1 nhánh hành boa-rô băm nhỏ, dầu mè"], ensure_ascii=False),
            json.dumps(["Cắt đậu hũ non thành khoanh vừa ăn, hấp nóng sơ 5 phút rồi xếp ra đĩa sâu lòng.", "Nấm đông cô rửa sạch cắt lát, cà rốt thái lát mỏng, đậu Hà Lan tước xơ.", "Phi thơm hành boa-rô, cho nấm và cà rốt vào xào chín, thêm 150ml nước lọc, nước tương và dầu hào chay.", "Hòa tan bột năng với chút nước, đổ từ từ vào chảo sốt đến khi sánh lại, thêm vài giọt dầu mè.", "Chan hỗn hợp sốt nấm nóng hổi lên đĩa đậu hũ non và dùng ngay với cơm trắng."], ensure_ascii=False),
            "user_1", "Đặng Hồng Tân", "approved", 0, 640, 62, "2026-03-18T09:40:00Z"
        ),
        (
            "rec_8", "Mì Ý Sốt Kem Nấm Bacon", "cat_1", 25, 2, "Trung bình",
            "https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&w=800&q=80",
            "Sợi mì Spaghetti dai vừa tới phủ lớp sốt kem béo ngậy, kết hợp thịt xông khói giòn mặn và nấm mỡ thơm ngọt.",
            json.dumps(["200g mì Spaghetti", "100g thịt xông khói (bacon) cắt miếng", "100g nấm mỡ thái lát", "150ml kem tươi (whipping cream)", "30g phô mai Parmesan bào", "2 tép tỏi băm, muối, tiêu đen, lá mùi tây"], ensure_ascii=False),
            json.dumps(["Luộc mì Ý trong nước sôi có pha chút muối khoảng 8-9 phút cho đạt độ chín al dente, giữ lại 1 ít nước luộc mì.", "Áp chảo thịt xông khói trên lửa vừa cho ra mỡ và vàng giòn, vớt ra để riêng.", "Dùng chảo đó phi thơm tỏi, cho nấm mỡ vào xào chín rồi đổ kem tươi và 2 thìa nước luộc mì vào đun sôi lăn tăn.", "Cho mì Ý và phô mai Parmesan vào đảo đều cho sốt bám quyện sợi mì, nêm tiêu đen vừa ăn.", "Bày ra đĩa, rắc thịt xông khói giòn và lá mùi tây lên trên."], ensure_ascii=False),
            "user_1", "Đặng Hồng Tân", "approved", 0, 1050, 91, "2026-03-20T17:00:00Z"
        ),
        (
            "rec_9", "Sinh Tố Bơ Sữa Dừa Béo Ngậy", "cat_5", 8, 2, "Dễ",
            "https://images.unsplash.com/photo-1623065422902-30a2d299bbe4?auto=format&fit=crop&w=800&q=80",
            "Ly sinh tố sánh mịn, thơm bùi vị bơ sáp chín hòa quyện cùng nước cốt dừa và sữa đặc ngọt dịu.",
            json.dumps(["1 quả bơ sáp chín lớn", "100ml sữa tươi không đường", "40ml nước cốt dừa", "30ml sữa đặc có đường", "1 chén đá bào nhỏ"], ensure_ascii=False),
            json.dumps(["Bổ đôi quả bơ, bỏ hạt, dùng muỗng nạo lấy phần thịt bơ.", "Cho thịt bơ, sữa tươi, nước cốt dừa, sữa đặc và đá bào vào máy xay sinh tố.", "Xay ở tốc độ cao khoảng 45 giây đến khi hỗn hợp sánh mịn hoàn toàn.", "Rót ra ly thủy tinh, có thể rắc thêm chút dừa khô giòn lên trên để tăng hương vị."], ensure_ascii=False),
            "user_2", "Nguyễn Thị Huyền Như", "approved", 0, 720, 73, "2026-03-22T10:15:00Z"
        ),
        (
            "rec_10", "Gỏi Cuốn Tôm Thịt Nước Chấm Tương Đậu", "cat_3", 25, 4, "Trung bình",
            "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=80",
            "Món cuốn thanh mát ít dầu mỡ với tôm tươi đỏ au, thịt ba chỉ luộc mềm, bún tươi và rau sống chấm tương đậu phộng.",
            json.dumps(["300g tôm sú tươi", "300g thịt ba chỉ heo", "1 xấp bánh tráng mỏng, 200g bún tươi", "Xà lách, rau thơm, hẹ, dưa leo", "3 thìa tương đen, 2 thìa bơ đậu phộng, tỏi phi, đậu phộng rang"], ensure_ascii=False),
            json.dumps(["Luộc chín thịt ba chỉ với chút muối, vớt ra ngâm nước lạnh cho trắng giòn rồi thái lát mỏng.", "Tôm luộc chín, bóc vỏ, chẻ đôi theo chiều dọc.", "Làm thấm ướt nhẹ bánh tráng, xếp xà lách, rau thơm, bún, thịt luộc lên trước, đặt tôm và nhánh hẹ ở mép ngoài rồi cuộn chặt tay.", "Pha nước chấm: phi thơm tỏi, cho tương đen, bơ đậu phộng và 50ml nước lọc vào khuấy sệt, rắc đậu phộng rang giã dập."], ensure_ascii=False),
            "user_1", "Đặng Hồng Tân", "pending", 0, 45, 0, "2026-03-25T16:20:00Z"
        ),
    ]
    cur.executemany(
        """INSERT INTO recipes (id, title, category_id, cook_time, servings, difficulty, image, description,
                                ingredients_json, steps_json, author_id, author_name, status, featured, views, likes_count, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        recipes,
    )

    favorites = [
        ("user_admin", "rec_1", "2026-03-01T08:00:00Z"),
        ("user_admin", "rec_4", "2026-03-02T08:00:00Z"),
        ("user_admin", "rec_7", "2026-03-03T08:00:00Z"),
        ("user_1", "rec_1", "2026-03-05T08:00:00Z"),
        ("user_1", "rec_2", "2026-03-06T08:00:00Z"),
        ("user_1", "rec_5", "2026-03-07T08:00:00Z"),
        ("user_2", "rec_3", "2026-03-08T08:00:00Z"),
        ("user_2", "rec_6", "2026-03-09T08:00:00Z"),
    ]
    cur.executemany(
        "INSERT INTO favorites (user_id, recipe_id, created_at) VALUES (?, ?, ?)",
        favorites,
    )

    comments = [
        ("cmt_1", "rec_1", "user_1", "Đặng Hồng Tân", "https://ui-avatars.com/api/?name=Dang+Hong+Tan&background=B7E4C7&color=3D405B&bold=true", 5, "Công thức cực kỳ chuẩn vị! Nước dùng trong và thơm mùi thảo mộc lắm, cả nhà mình ai cũng khen.", "2026-03-10T10:00:00Z"),
        ("cmt_2", "rec_1", "user_2", "Nguyễn Thị Huyền Như", "https://ui-avatars.com/api/?name=Huyen+Nhu&background=FFF3B0&color=3D405B&bold=true", 5, "Lần đầu tự nấu phở bò tại nhà mà thành công mỹ mãn nhờ hướng dẫn chi tiết từng bước.", "2026-03-12T18:30:00Z"),
        ("cmt_3", "rec_2", "user_2", "Nguyễn Thị Huyền Như", "https://ui-avatars.com/api/?name=Huyen+Nhu&background=FFF3B0&color=3D405B&bold=true", 4, "Làm buổi sáng rất nhanh, bơ tỏi thơm nức mũi luôn.", "2026-03-13T07:45:00Z"),
        ("cmt_4", "rec_4", "user_admin", "Nguyễn Phương Anh", "https://ui-avatars.com/api/?name=Nguyen+Phuong+Anh&background=FFB5A7&color=3D405B&bold=true", 5, "Tỷ lệ kem và bánh rất hài hòa, vị Matcha không bị đắng gắt. Rất đáng thử!", "2026-03-15T20:10:00Z"),
        ("cmt_5", "rec_5", "user_1", "Đặng Hồng Tân", "https://ui-avatars.com/api/?name=Dang+Hong+Tan&background=B7E4C7&color=3D405B&bold=true", 5, "Ướp mật ong giúp miếng sườn mềm và lên màu đẹp mắt hơn hẳn.", "2026-03-19T12:20:00Z"),
    ]
    cur.executemany(
        """INSERT INTO comments (id, recipe_id, user_id, user_name, user_avatar, rating, content, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
        comments,
    )


def serialize_user(row, fav_ids=None):
    # Cố tình không trả trường password về frontend để đảm bảo bảo mật
    return {
        "id": row["id"],
        "name": row["name"],
        "username": row["username"],
        "email": row["email"],
        "role": row["role"],
        "status": row["status"],
        "avatar": row["avatar"],
        "bio": row["bio"],
        "favorites": fav_ids if fav_ids is not None else [],
        "createdAt": row["created_at"],
    }


def serialize_recipe(row):
    return {
        "id": row["id"],
        "title": row["title"],
        "categoryId": row["category_id"],
        "cookTime": row["cook_time"],
        "servings": row["servings"],
        "difficulty": row["difficulty"],
        "image": row["image"],
        "description": row["description"],
        # Chuyển chuỗi JSON lưu trong SQLite thành mảng JavaScript
        "ingredients": json.loads(row["ingredients_json"] or "[]"),
        "steps": json.loads(row["steps_json"] or "[]"),
        "authorId": row["author_id"],
        "authorName": row["author_name"],
        "status": row["status"],
        "featured": bool(row["featured"]),
        "views": row["views"],
        "likesCount": row["likes_count"],
        "createdAt": row["created_at"],
    }


def serialize_comment(row):
    return {
        "id": row["id"],
        "recipeId": row["recipe_id"],
        "userId": row["user_id"],
        "userName": row["user_name"],
        "userAvatar": row["user_avatar"],
        "rating": row["rating"],
        "content": row["content"],
        "createdAt": row["created_at"],
    }


def get_bootstrap_data():
    # Gom toàn bộ dữ liệu ban đầu trong 1 request để frontend nạp nhanh và đồng bộ cache
    conn = get_conn()
    cur = conn.cursor()

    fav_rows = cur.execute("SELECT user_id, recipe_id FROM favorites").fetchall()
    fav_map = {}
    for f in fav_rows:
        fav_map.setdefault(f["user_id"], []).append(f["recipe_id"])

    users = [
        serialize_user(r, fav_map.get(r["id"], []))
        for r in cur.execute("SELECT * FROM users ORDER BY created_at ASC").fetchall()
    ]
    categories = [
        dict(r) for r in cur.execute("SELECT * FROM categories").fetchall()
    ]
    recipes = [
        serialize_recipe(r)
        for r in cur.execute("SELECT * FROM recipes ORDER BY created_at DESC").fetchall()
    ]
    comments = [
        serialize_comment(r)
        for r in cur.execute("SELECT * FROM comments ORDER BY created_at DESC").fetchall()
    ]
    conn.close()
    return {
        "users": users,
        "categories": categories,
        "recipes": recipes,
        "comments": comments,
    }


class CookBookHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def log_message(self, format, *args):
        # Giữ log gọn gàng
        pass

    def send_json(self, status_code, payload):
        # Đóng gói dict Python thành chuỗi JSON UTF-8, tắt cache trình duyệt để luôn nhận dữ liệu mới
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def read_json_body(self):
        # Đọc đúng số byte theo header Content-Length rồi parse từ JSON string sang dict
        length = int(self.headers.get("Content-Length", "0") or 0)
        if length == 0:
            return {}
        raw = self.rfile.read(length)
        return json.loads(raw.decode("utf-8"))

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path

        # Bảo vệ file nhạy cảm / nội bộ: chặn tải trực tiếp database, source server hoặc thư mục .git
        if path in ("/cookbook.db", "/server.py") or path.startswith("/.git"):
            self.send_error(403, "Forbidden")
            return

        # API trả toàn bộ dữ liệu khởi tạo cho frontend (users, categories, recipes, comments)
        if path == "/api/bootstrap":
            self.send_json(200, get_bootstrap_data())
            return

        # Mặc định truy cập "/" sẽ trả về trang chủ index.html
        if path == "/":
            self.path = "/index.html"
        super().do_GET()

    def do_POST(self):
        path = urlparse(self.path).path
        data = self.read_json_body()
        conn = get_conn()
        cur = conn.cursor()

        try:
            # 1. Đăng nhập: hỗ trợ nhập username (vd: "admin") hoặc email; dùng tham số "?" để chống SQL Injection
            if path == "/api/auth/login":
                identifier = (data.get("identifier") or data.get("email") or "").strip().lower()
                password = data.get("password") or ""
                row = cur.execute(
                    "SELECT * FROM users WHERE LOWER(username) = ? OR LOWER(email) = ?",
                    (identifier, identifier),
                ).fetchone()
                if not row or row["password"] != password:
                    self.send_json(200, {"ok": False, "message": "Tên đăng nhập/Email hoặc mật khẩu không chính xác."})
                    return
                if row["status"] == "locked":
                    self.send_json(200, {"ok": False, "message": "Tài khoản của bạn đã bị khóa bởi Quản trị viên."})
                    return
                # Lấy danh sách ID món ăn user đã yêu thích từ bảng trung gian favorites
                favs = [r["recipe_id"] for r in cur.execute("SELECT recipe_id FROM favorites WHERE user_id = ?", (row["id"],)).fetchall()]
                self.send_json(200, {"ok": True, "user": serialize_user(row, favs)})
                return

            # 2. Đăng ký tài khoản mới: kiểm tra trùng email/username trước khi INSERT
            if path == "/api/auth/register":
                name = (data.get("name") or "").strip()
                email = (data.get("email") or "").strip().lower()
                password = data.get("password") or ""
                username = (data.get("username") or email.split("@")[0]).strip().lower()

                exists = cur.execute(
                    "SELECT id FROM users WHERE LOWER(email) = ? OR LOWER(username) = ?",
                    (email, username),
                ).fetchone()
                if exists:
                    self.send_json(200, {"ok": False, "message": "Email hoặc tên đăng nhập này đã được sử dụng."})
                    return

                uid = gen_id("user")
                avatar = f"https://ui-avatars.com/api/?name={quote(name)}&background=FFB5A7&color=3D405B&bold=true"
                created = now_iso()
                cur.execute(
                    """INSERT INTO users (id, name, username, email, password, role, status, avatar, bio, created_at)
                       VALUES (?, ?, ?, ?, ?, 'user', 'active', ?, 'Thành viên mới của cộng đồng CookBook.', ?)""",
                    (uid, name, username, email, password, avatar, created),
                )
                conn.commit()
                row = cur.execute("SELECT * FROM users WHERE id = ?", (uid,)).fetchone()
                self.send_json(200, {"ok": True, "user": serialize_user(row, [])})
                return

            # 3. Khóa / mở khóa tài khoản người dùng (chặn không cho tự khóa tài khoản admin)
            if path.startswith("/api/users/") and path.endswith("/toggle-status"):
                uid = path.split("/")[3]
                row = cur.execute("SELECT * FROM users WHERE id = ?", (uid,)).fetchone()
                if not row:
                    self.send_json(404, {"ok": False, "message": "Không tìm thấy tài khoản."})
                    return
                if row["role"] == "admin":
                    self.send_json(200, {"ok": False, "message": "Không thể khóa tài khoản Quản trị viên."})
                    return
                new_status = "locked" if row["status"] == "active" else "active"
                cur.execute("UPDATE users SET status = ? WHERE id = ?", (new_status, uid))
                conn.commit()
                updated = cur.execute("SELECT * FROM users WHERE id = ?", (uid,)).fetchone()
                self.send_json(200, {"ok": True, "user": serialize_user(updated)})
                return

            # 4. Thêm mới hoặc cập nhật danh mục món ăn (có id -> UPDATE, chưa có -> INSERT)
            if path == "/api/categories":
                cid = data.get("id")
                name = (data.get("name") or "").strip()
                icon = (data.get("icon") or "🍽️").strip() or "🍽️"
                desc = (data.get("description") or "").strip()
                if cid:
                    cur.execute(
                        "UPDATE categories SET name = ?, icon = ?, description = ? WHERE id = ?",
                        (name, icon, desc, cid),
                    )
                else:
                    cid = gen_id("cat")
                    cur.execute(
                        "INSERT INTO categories (id, name, icon, description) VALUES (?, ?, ?, ?)",
                        (cid, name, icon, desc),
                    )
                conn.commit()
                self.send_json(200, {"ok": True, "id": cid})
                return

            # 5. Tạo mới hoặc chỉnh sửa công thức nấu ăn (kiểm tra quyền sở hữu ở server)
            if path == "/api/recipes":
                rid = data.get("id")
                user_id = data.get("userId")
                user = cur.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
                if not user:
                    self.send_json(401, {"ok": False, "message": "Vui lòng đăng nhập."})
                    return

                title = (data.get("title") or "").strip()
                cat_id = data.get("categoryId")
                cook_time = int(data.get("cookTime") or 15)
                servings = int(data.get("servings") or 2)
                difficulty = data.get("difficulty") or "Dễ"
                image = data.get("image") or ""
                desc = (data.get("description") or "").strip()
                ing_json = json.dumps(data.get("ingredients") or [], ensure_ascii=False)
                steps_json = json.dumps(data.get("steps") or [], ensure_ascii=False)

                if rid:
                    existing = cur.execute("SELECT * FROM recipes WHERE id = ?", (rid,)).fetchone()
                    if not existing:
                        self.send_json(404, {"ok": False, "message": "Không tìm thấy công thức."})
                        return
                    if user["role"] != "admin" and existing["author_id"] != user["id"]:
                        self.send_json(403, {"ok": False, "message": "Bạn không có quyền chỉnh sửa công thức này."})
                        return

                    # Nếu là Admin đăng/sửa -> giữ hoặc đặt trực tiếp trạng thái; User đăng mới -> chờ duyệt ("pending")
                    featured = int(bool(data.get("featured"))) if "featured" in data else existing["featured"]
                    if user["role"] == "admin":
                        status = data.get("status") or existing["status"]
                    else:
                        status = "pending" if existing["status"] == "rejected" else existing["status"]

                    cur.execute(
                        """UPDATE recipes SET title=?, category_id=?, cook_time=?, servings=?, difficulty=?,
                           image=?, description=?, ingredients_json=?, steps_json=?, featured=?, status=?
                           WHERE id=?""",
                        (title, cat_id, cook_time, servings, difficulty, image, desc, ing_json, steps_json, featured, status, rid),
                    )
                else:
                    rid = gen_id("rec")
                    status = "approved" if user["role"] == "admin" else "pending"
                    featured = 1 if (data.get("featured") and user["role"] == "admin") else 0
                    cur.execute(
                        """INSERT INTO recipes (id, title, category_id, cook_time, servings, difficulty, image,
                           description, ingredients_json, steps_json, author_id, author_name, status, featured,
                           views, likes_count, created_at)
                           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?)""",
                        (rid, title, cat_id, cook_time, servings, difficulty, image, desc, ing_json, steps_json,
                         user["id"], user["name"], status, featured, now_iso()),
                    )
                conn.commit()
                row = cur.execute("SELECT * FROM recipes WHERE id = ?", (rid,)).fetchone()
                self.send_json(200, {"ok": True, "recipe": serialize_recipe(row)})
                return

            # 6. Admin duyệt ("approved") hoặc từ chối ("rejected") công thức người dùng gửi lên
            if path.startswith("/api/recipes/") and path.endswith("/status"):
                rid = path.split("/")[3]
                status = data.get("status")
                cur.execute("UPDATE recipes SET status = ? WHERE id = ?", (status, rid))
                conn.commit()
                row = cur.execute("SELECT * FROM recipes WHERE id = ?", (rid,)).fetchone()
                self.send_json(200, {"ok": True, "recipe": serialize_recipe(row) if row else None})
                return

            # 7. Tăng bộ đếm lượt xem khi người dùng mở trang chi tiết món ăn
            if path.startswith("/api/recipes/") and path.endswith("/view"):
                rid = path.split("/")[3]
                cur.execute("UPDATE recipes SET views = views + 1 WHERE id = ?", (rid,))
                conn.commit()
                self.send_json(200, {"ok": True})
                return

            # 8. Bật/tắt yêu thích: thêm hoặc xóa dòng trong bảng favorites, đồng thời cộng/trừ likes_count
            if path == "/api/favorites/toggle":
                uid = data.get("userId")
                rid = data.get("recipeId")
                exists = cur.execute(
                    "SELECT 1 FROM favorites WHERE user_id = ? AND recipe_id = ?", (uid, rid)
                ).fetchone()
                if exists:
                    cur.execute("DELETE FROM favorites WHERE user_id = ? AND recipe_id = ?", (uid, rid))
                    cur.execute("UPDATE recipes SET likes_count = MAX(0, likes_count - 1) WHERE id = ?", (rid,))
                    is_fav = False
                else:
                    cur.execute(
                        "INSERT INTO favorites (user_id, recipe_id, created_at) VALUES (?, ?, ?)",
                        (uid, rid, now_iso()),
                    )
                    cur.execute("UPDATE recipes SET likes_count = likes_count + 1 WHERE id = ?", (rid,))
                    is_fav = True
                conn.commit()
                self.send_json(200, {"ok": True, "isFavorited": is_fav})
                return

            # 9. Thêm bình luận và điểm đánh giá sao (1-5) cho món ăn
            if path == "/api/comments":
                uid = data.get("userId")
                rid = data.get("recipeId")
                rating = int(data.get("rating") or 5)
                content = (data.get("content") or "").strip()
                user = cur.execute("SELECT * FROM users WHERE id = ?", (uid,)).fetchone()
                if not user:
                    self.send_json(401, {"ok": False, "message": "Bạn cần đăng nhập để bình luận."})
                    return
                cid = gen_id("cmt")
                created = now_iso()
                cur.execute(
                    """INSERT INTO comments (id, recipe_id, user_id, user_name, user_avatar, rating, content, created_at)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
                    (cid, rid, user["id"], user["name"], user["avatar"], rating, content, created),
                )
                conn.commit()
                row = cur.execute("SELECT * FROM comments WHERE id = ?", (cid,)).fetchone()
                self.send_json(200, {"ok": True, "comment": serialize_comment(row)})
                return

            # 10. Khôi phục toàn bộ SQLite Database về trạng thái dữ liệu mẫu ban đầu
            if path == "/api/reset":
                conn.close()
                init_db(force_reset=True)
                self.send_json(200, {"ok": True})
                return

            self.send_json(404, {"ok": False, "message": "API endpoint not found"})
        finally:
            try:
                conn.close()
            except Exception:
                pass

    def do_PUT(self):
        path = urlparse(self.path).path
        data = self.read_json_body()
        conn = get_conn()
        cur = conn.cursor()

        try:
            # Cập nhật hồ sơ cá nhân và đồng bộ tên/avatar mới sang các công thức & bình luận cũ của user
            if path.startswith("/api/users/") and path.endswith("/profile"):
                uid = path.split("/")[3]
                row = cur.execute("SELECT * FROM users WHERE id = ?", (uid,)).fetchone()
                if not row:
                    self.send_json(404, {"ok": False, "message": "Không tìm thấy người dùng."})
                    return

                name = (data.get("name") or row["name"]).strip()
                bio = (data.get("bio") if data.get("bio") is not None else row["bio"]).strip()
                avatar = (data.get("avatar") or "").strip() or row["avatar"]
                password = data.get("password") or row["password"]

                cur.execute(
                    "UPDATE users SET name = ?, bio = ?, avatar = ?, password = ? WHERE id = ?",
                    (name, bio, avatar, password, uid),
                )
                cur.execute("UPDATE recipes SET author_name = ? WHERE author_id = ?", (name, uid))
                cur.execute(
                    "UPDATE comments SET user_name = ?, user_avatar = ? WHERE user_id = ?",
                    (name, avatar, uid),
                )
                conn.commit()
                updated = cur.execute("SELECT * FROM users WHERE id = ?", (uid,)).fetchone()
                favs = [r["recipe_id"] for r in cur.execute("SELECT recipe_id FROM favorites WHERE user_id = ?", (uid,)).fetchall()]
                self.send_json(200, {"ok": True, "user": serialize_user(updated, favs)})
                return

            self.send_json(404, {"ok": False, "message": "API endpoint not found"})
        finally:
            conn.close()

    def do_DELETE(self):
        path = urlparse(self.path).path
        conn = get_conn()
        cur = conn.cursor()

        try:
            # Xóa danh mục: chặn xóa nếu vẫn còn công thức thuộc danh mục đó
            if path.startswith("/api/categories/"):
                cid = path.split("/")[3]
                used = cur.execute("SELECT 1 FROM recipes WHERE category_id = ?", (cid,)).fetchone()
                if used:
                    self.send_json(200, {"ok": False, "message": "Danh mục này đang có công thức sử dụng. Hãy chuyển hoặc xóa công thức trước."})
                    return
                cur.execute("DELETE FROM categories WHERE id = ?", (cid,))
                conn.commit()
                self.send_json(200, {"ok": True})
                return

            # Xóa công thức: dọn sạch bình luận và lượt yêu thích liên quan để tránh dữ liệu mồ côi
            if path.startswith("/api/recipes/"):
                rid = path.split("/")[3]
                cur.execute("DELETE FROM recipes WHERE id = ?", (rid,))
                cur.execute("DELETE FROM comments WHERE recipe_id = ?", (rid,))
                cur.execute("DELETE FROM favorites WHERE recipe_id = ?", (rid,))
                conn.commit()
                self.send_json(200, {"ok": True})
                return

            if path.startswith("/api/comments/"):
                cid = path.split("/")[3]
                cur.execute("DELETE FROM comments WHERE id = ?", (cid,))
                conn.commit()
                self.send_json(200, {"ok": True})
                return

            self.send_json(404, {"ok": False, "message": "API endpoint not found"})
        finally:
            conn.close()


if __name__ == "__main__":
    init_db()
    server = ThreadingHTTPServer(("0.0.0.0", PORT), CookBookHandler)
    print(f"CookBook SQLite Server running at http://localhost:{PORT}")
    print(f"Database file: {DB_PATH}")
    server.serve_forever()
