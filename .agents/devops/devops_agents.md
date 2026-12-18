# DEVOPS_AGENTS.md: Quy Chuẩn Build, Môi Trường & CI/CD

Tài liệu này quy định các nguyên tắc an toàn khi Agent thao tác với build, Docker, CI/CD và biến môi trường trong dự án **CookBook**.

---

## 1. Nguyên Tắc An Toàn Vận Hành

1. **Không thao tác phá hủy trên Production / Staging chung**: Tuyệt đối không chạy lệnh deploy, restart dịch vụ production, xóa volume DB, hay thay đổi hạ tầng cloud khi chưa có xác nhận rõ ràng của người dùng.
2. **Ưu tiên chạy thử (Dry-Run)**: Trước khi chạy lệnh có tác động lớn (migration, dọn dẹp container/image, build release), ưu tiên kiểm tra trước bằng `--dry-run`, `docker compose config`, hoặc chạy trên môi trường cục bộ.
3. **Đồng bộ với CI**: Khi sửa cấu hình lint, test, build hoặc dependency, kiểm tra các file workflow (`.github/workflows/`, `.gitlab-ci.yml`) để đảm bảo CI vẫn chạy đúng.
4. **Không sửa file sinh tự động**: Không chỉnh tay vào `dist/`, `build/`, `.next/`, `node_modules/`, `.venv/`; luôn sửa từ file nguồn rồi build lại.

---

## 2. Tuỳ Chỉnh Theo Dự Án (`CookBook`)

```yaml
Lệnh Build Production  : Không cần build (chạy trực tiếp file tĩnh)
Docker / Compose       : Chưa thiết lập
Pipeline CI/CD         : Chưa thiết lập
Biến môi trường chính  : Không yêu cầu
```
