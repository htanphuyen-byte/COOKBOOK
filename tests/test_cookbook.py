"""
tests/test_cookbook.py
Bo kiem thu tu dong toan dien (Integration & API Test) cho CookBook.
- Su dung Python stdlib `unittest` (khong can cai them thu vien).
- Chay tren SQLite database tam thoi (tempfile) nen khong lam hong du lieu that `cookbook.db`.

Cach chay:
    python -m unittest discover -s tests -v
"""

import json
import os
import sys
import tempfile
import threading
import unittest
from http.server import ThreadingHTTPServer
from urllib.error import HTTPError
from urllib.request import Request, urlopen

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

import server  # noqa: E402


class CookBookAPITestCase(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp_dir = tempfile.TemporaryDirectory()
        cls.orig_db_path = server.DB_PATH
        server.DB_PATH = os.path.join(cls.tmp_dir.name, "test_cookbook.db")
        server.init_db(force_reset=True)

        cls.httpd = ThreadingHTTPServer(("127.0.0.1", 0), server.CookBookHandler)
        cls.port = cls.httpd.server_address[1]
        cls.base_url = f"http://127.0.0.1:{cls.port}"

        cls.server_thread = threading.Thread(target=cls.httpd.serve_forever, daemon=True)
        cls.server_thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.httpd.shutdown()
        cls.httpd.server_close()
        server.DB_PATH = cls.orig_db_path
        cls.tmp_dir.cleanup()

    def setUp(self):
        # Reset DB ve trang thai goc truoc moi test de dam bao doc lap & lap lai duoc
        server.init_db(force_reset=True)

    def request_json(self, method, path, body=None):
        data = json.dumps(body).encode("utf-8") if body is not None else None
        headers = {"Content-Type": "application/json"} if body is not None else {}
        req = Request(f"{self.base_url}{path}", data=data, headers=headers, method=method)
        try:
            with urlopen(req) as resp:
                return resp.status, json.loads(resp.read().decode("utf-8"))
        except HTTPError as err:
            raw = err.read().decode("utf-8")
            try:
                return err.code, json.loads(raw)
            except ValueError:
                return err.code, raw

    def request_raw(self, path):
        req = Request(f"{self.base_url}{path}", method="GET")
        try:
            with urlopen(req) as resp:
                return resp.status, resp.read().decode("utf-8", errors="ignore")
        except HTTPError as err:
            return err.code, err.read().decode("utf-8", errors="ignore")

    # ==================== 1. STATIC & SECURITY ====================
    def test_static_pages_served(self):
        status, html = self.request_raw("/")
        self.assertEqual(status, 200)
        self.assertIn("CookBook", html)

        status_admin, html_admin = self.request_raw("/admin.html")
        self.assertEqual(status_admin, 200)
        self.assertIn("Admin Dashboard", html_admin)

    def test_sensitive_files_blocked(self):
        for path in ("/cookbook.db", "/server.py", "/.git/config"):
            status, _ = self.request_raw(path)
            self.assertEqual(status, 403, f"Expected 403 for {path}, got {status}")

    # ==================== 2. BOOTSTRAP & SEED DATA ====================
    def test_bootstrap_seed_data_and_no_password_leak(self):
        status, data = self.request_json("GET", "/api/bootstrap")
        self.assertEqual(status, 200)
        self.assertEqual(len(data["users"]), 3)
        self.assertEqual(len(data["categories"]), 6)
        self.assertEqual(len(data["recipes"]), 10)
        self.assertEqual(len(data["comments"]), 5)

        user_names = {u["name"] for u in data["users"]}
        self.assertEqual(
            user_names,
            {"Nguyễn Phương Anh", "Đặng Hồng Tân", "Nguyễn Thị Huyền Như"},
        )
        for u in data["users"]:
            self.assertNotIn("password", u)

        # Kiem tra mang ingredients va steps da duoc parse tu JSON
        sample_rec = data["recipes"][0]
        self.assertIsInstance(sample_rec["ingredients"], list)
        self.assertIsInstance(sample_rec["steps"], list)

    # ==================== 3. AUTH & USERS ====================
    def test_admin_login_by_username_and_email(self):
        status, res = self.request_json("POST", "/api/auth/login", {"identifier": "admin", "password": "123456"})
        self.assertEqual(status, 200)
        self.assertTrue(res["ok"])
        self.assertEqual(res["user"]["name"], "Nguyễn Phương Anh")
        self.assertEqual(res["user"]["role"], "admin")
        self.assertNotIn("password", res["user"])

        status2, res2 = self.request_json("POST", "/api/auth/login", {"identifier": "ADMIN@COOKBOOK.VN", "password": "123456"})
        self.assertEqual(status2, 200)
        self.assertTrue(res2["ok"])
        self.assertEqual(res2["user"]["id"], "user_admin")

    def test_customer_login_and_invalid_credentials(self):
        _, ok_res = self.request_json(
            "POST",
            "/api/auth/login",
            {"identifier": "danghongtan@cookbook.vn", "password": "123456"},
        )
        self.assertTrue(ok_res["ok"])
        self.assertEqual(ok_res["user"]["name"], "Đặng Hồng Tân")

        _, bad_pass = self.request_json("POST", "/api/auth/login", {"identifier": "admin", "password": "wrong"})
        self.assertFalse(bad_pass["ok"])

        _, missing = self.request_json("POST", "/api/auth/login", {"identifier": "khongtontai", "password": "123"})
        self.assertFalse(missing["ok"])

    def test_sql_injection_login_blocked(self):
        _, res = self.request_json(
            "POST",
            "/api/auth/login",
            {"identifier": "' OR '1'='1", "password": "' OR '1'='1"},
        )
        self.assertFalse(res["ok"])

    def test_register_and_duplicate_email(self):
        _, res = self.request_json(
            "POST",
            "/api/auth/register",
            {"name": "Trần Minh Khoa", "email": "khoa@cookbook.vn", "password": "password123"},
        )
        self.assertTrue(res["ok"])
        self.assertEqual(res["user"]["role"], "user")
        self.assertEqual(res["user"]["username"], "khoa")

        _, dup = self.request_json(
            "POST",
            "/api/auth/register",
            {"name": "Trùng Email", "email": "KHOA@COOKBOOK.VN", "password": "password123"},
        )
        self.assertFalse(dup["ok"])

    def test_toggle_user_status_lock_and_unlock(self):
        # Khong duoc khoa Admin
        _, admin_lock = self.request_json("POST", "/api/users/user_admin/toggle-status", {})
        self.assertFalse(admin_lock["ok"])

        # Khoa user_1 -> khong dang nhap duoc
        _, locked = self.request_json("POST", "/api/users/user_1/toggle-status", {})
        self.assertTrue(locked["ok"])
        self.assertEqual(locked["user"]["status"], "locked")

        _, denied = self.request_json("POST", "/api/auth/login", {"identifier": "danghongtan", "password": "123456"})
        self.assertFalse(denied["ok"])

        # Mo khoa -> dang nhap lai binh thuong
        _, unlocked = self.request_json("POST", "/api/users/user_1/toggle-status", {})
        self.assertTrue(unlocked["ok"])
        self.assertEqual(unlocked["user"]["status"], "active")

        _, allowed = self.request_json("POST", "/api/auth/login", {"identifier": "danghongtan", "password": "123456"})
        self.assertTrue(allowed["ok"])

    def test_update_profile_syncs_recipes_and_comments(self):
        status, res = self.request_json(
            "PUT",
            "/api/users/user_1/profile",
            {"name": "Đặng Hồng Tân Updated", "bio": "Đầu bếp gia đình"},
        )
        self.assertEqual(status, 200)
        self.assertTrue(res["ok"])
        self.assertEqual(res["user"]["name"], "Đặng Hồng Tân Updated")

        _, boot = self.request_json("GET", "/api/bootstrap")
        user1_recipes = [r for r in boot["recipes"] if r["authorId"] == "user_1"]
        self.assertTrue(all(r["authorName"] == "Đặng Hồng Tân Updated" for r in user1_recipes))
        user1_comments = [c for c in boot["comments"] if c["userId"] == "user_1"]
        self.assertTrue(all(c["userName"] == "Đặng Hồng Tân Updated" for c in user1_comments))

        status_404, _ = self.request_json("PUT", "/api/users/no_such_user/profile", {"name": "X"})
        self.assertEqual(status_404, 404)

    # ==================== 4. CATEGORIES CRUD ====================
    def test_category_crud_and_delete_protection(self):
        # Tao moi
        _, created = self.request_json(
            "POST",
            "/api/categories",
            {"name": "Món Nướng", "icon": "🍖", "description": "Các món nướng BBQ"},
        )
        self.assertTrue(created["ok"])
        new_id = created["id"]

        # Sua
        _, updated = self.request_json(
            "POST",
            "/api/categories",
            {"id": new_id, "name": "Đồ Nướng BBQ", "icon": "🔥", "description": "Thơm ngon"},
        )
        self.assertTrue(updated["ok"])

        # Khong cho xoa danh muc dang co cong thuc (cat_1)
        _, blocked_del = self.request_json("DELETE", "/api/categories/cat_1")
        self.assertFalse(blocked_del["ok"])

        # Xoa danh muc rong moi tao -> thanh cong
        _, ok_del = self.request_json("DELETE", f"/api/categories/{new_id}")
        self.assertTrue(ok_del["ok"])

    # ==================== 5. RECIPES CRUD & APPROVAL ====================
    def test_recipe_permissions_and_approval_flow(self):
        payload = {
            "title": "Bún Bò Huế",
            "categoryId": "cat_1",
            "cookTime": 45,
            "servings": 4,
            "difficulty": "Khó",
            "image": "",
            "description": "Đậm đà hương vị Huế",
            "ingredients": ["Xương bò", "Bún", "Sả"],
            "steps": ["Hầm xương", "Nêm gia vị"],
        }

        # Chua dang nhap -> 401
        status_401, _ = self.request_json("POST", "/api/recipes", payload)
        self.assertEqual(status_401, 401)

        # User thuong dang bai -> pending
        payload_user = {**payload, "userId": "user_1"}
        _, user_rec = self.request_json("POST", "/api/recipes", payload_user)
        self.assertTrue(user_rec["ok"])
        rid = user_rec["recipe"]["id"]
        self.assertEqual(user_rec["recipe"]["status"], "pending")

        # User khac (user_2) khong duoc sua bai cua user_1 -> 403
        status_403, _ = self.request_json(
            "POST",
            "/api/recipes",
            {**payload_user, "id": rid, "userId": "user_2"},
        )
        self.assertEqual(status_403, 403)

        # Admin tu choi -> rejected
        _, rej = self.request_json("POST", f"/api/recipes/{rid}/status", {"status": "rejected"})
        self.assertEqual(rej["recipe"]["status"], "rejected")

        # Tac gia sua lai bai bi tu choi -> quay lai pending
        _, resub = self.request_json("POST", "/api/recipes", {**payload_user, "id": rid, "title": "Bún Bò Huế Chuẩn"})
        self.assertEqual(resub["recipe"]["status"], "pending")

        # Admin duyet -> approved
        _, app = self.request_json("POST", f"/api/recipes/{rid}/status", {"status": "approved"})
        self.assertEqual(app["recipe"]["status"], "approved")

        # Admin dang bai -> approved ngay lap tuc
        _, adm_rec = self.request_json(
            "POST",
            "/api/recipes",
            {**payload, "title": "Món Admin", "userId": "user_admin", "featured": True},
        )
        self.assertEqual(adm_rec["recipe"]["status"], "approved")
        self.assertTrue(adm_rec["recipe"]["featured"])

    def test_increment_views_and_delete_cascade(self):
        _, before = self.request_json("GET", "/api/bootstrap")
        rec1_before = next(r for r in before["recipes"] if r["id"] == "rec_1")
        self.request_json("POST", "/api/recipes/rec_1/view", {})
        _, after = self.request_json("GET", "/api/bootstrap")
        rec1_after = next(r for r in after["recipes"] if r["id"] == "rec_1")
        self.assertEqual(rec1_after["views"], rec1_before["views"] + 1)

        # Xoa rec_1 -> xoa luon comment & favorite lien quan
        _, del_res = self.request_json("DELETE", "/api/recipes/rec_1")
        self.assertTrue(del_res["ok"])
        _, post_del = self.request_json("GET", "/api/bootstrap")
        self.assertFalse(any(r["id"] == "rec_1" for r in post_del["recipes"]))
        self.assertFalse(any(c["recipeId"] == "rec_1" for c in post_del["comments"]))
        self.assertFalse(any("rec_1" in u["favorites"] for u in post_del["users"]))

    # ==================== 6. FAVORITES ====================
    def test_toggle_favorite(self):
        # user_1 ban dau da thich rec_1 -> lan 1 bo thich, lan 2 thich lai
        _, boot0 = self.request_json("GET", "/api/bootstrap")
        likes0 = next(r for r in boot0["recipes"] if r["id"] == "rec_1")["likesCount"]

        _, off = self.request_json("POST", "/api/favorites/toggle", {"userId": "user_1", "recipeId": "rec_1"})
        self.assertTrue(off["ok"])
        self.assertFalse(off["isFavorited"])

        _, boot1 = self.request_json("GET", "/api/bootstrap")
        likes1 = next(r for r in boot1["recipes"] if r["id"] == "rec_1")["likesCount"]
        self.assertEqual(likes1, likes0 - 1)

        _, on = self.request_json("POST", "/api/favorites/toggle", {"userId": "user_1", "recipeId": "rec_1"})
        self.assertTrue(on["ok"])
        self.assertTrue(on["isFavorited"])

        _, boot2 = self.request_json("GET", "/api/bootstrap")
        likes2 = next(r for r in boot2["recipes"] if r["id"] == "rec_1")["likesCount"]
        self.assertEqual(likes2, likes0)

    # ==================== 7. COMMENTS & RATINGS ====================
    def test_comments_auth_create_and_delete(self):
        status_401, _ = self.request_json(
            "POST",
            "/api/comments",
            {"recipeId": "rec_2", "rating": 5, "content": "Ngon"},
        )
        self.assertEqual(status_401, 401)

        _, added = self.request_json(
            "POST",
            "/api/comments",
            {"recipeId": "rec_2", "userId": "user_1", "rating": 5, "content": "Rất dễ làm!"},
        )
        self.assertTrue(added["ok"])
        cid = added["comment"]["id"]

        _, deleted = self.request_json("DELETE", f"/api/comments/{cid}")
        self.assertTrue(deleted["ok"])
        _, boot = self.request_json("GET", "/api/bootstrap")
        self.assertFalse(any(c["id"] == cid for c in boot["comments"]))

    # ==================== 8. RESET & 404 ====================
    def test_reset_restores_seed_data(self):
        self.request_json("DELETE", "/api/recipes/rec_1")
        _, reset_res = self.request_json("POST", "/api/reset", {})
        self.assertTrue(reset_res["ok"])
        _, boot = self.request_json("GET", "/api/bootstrap")
        self.assertEqual(len(boot["recipes"]), 10)
        self.assertEqual(len(boot["users"]), 3)

    def test_unknown_api_endpoints_return_404(self):
        self.assertEqual(self.request_json("POST", "/api/unknown", {})[0], 404)
        self.assertEqual(self.request_json("PUT", "/api/unknown", {})[0], 404)
        self.assertEqual(self.request_json("DELETE", "/api/unknown")[0], 404)


if __name__ == "__main__":
    unittest.main()
