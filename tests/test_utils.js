/**
 * tests/test_utils.js
 * Unit test cho các hàm tiện ích dùng chung trong js/utils.js.
 *
 * Cách chạy:
 *   node tests/test_utils.js
 */

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const utilsPath = path.join(__dirname, "..", "js", "utils.js");
const code = fs.readFileSync(utilsPath, "utf8");

// Tạo môi trường giả lập `window` để nạp js/utils.js trong Node.js
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(code, sandbox);

const Utils = sandbox.window.CookBookUtils;
assert.ok(Utils, "CookBookUtils phải được gắn vào window");

// 1. Kiểm tra escapeHtml chống XSS
assert.strictEqual(
  Utils.escapeHtml('<script>alert("xss")</script>'),
  "&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;"
);
assert.strictEqual(Utils.escapeHtml("Phở 'Bò' & Gà"), "Phở &#39;Bò&#39; &amp; Gà");
assert.strictEqual(Utils.escapeHtml(null), "");
assert.strictEqual(Utils.escapeHtml(undefined), "");

// 2. Kiểm tra formatDate
assert.strictEqual(Utils.formatDate(""), "");
assert.strictEqual(Utils.formatDate("invalid-date"), "");
assert.match(Utils.formatDate("2026-03-10T10:00:00Z"), /\d{2}\/\d{2}\/2026/);

// 3. Kiểm tra renderStars
const stars3 = Utils.renderStars(3);
assert.strictEqual((stars3.match(/class="star filled"/g) || []).length, 3);
assert.strictEqual((stars3.match(/class="star "/g) || []).length, 2);

const stars5 = Utils.renderStars(5);
assert.strictEqual((stars5.match(/class="star filled"/g) || []).length, 5);

const stars0 = Utils.renderStars(0);
assert.strictEqual((stars0.match(/class="star filled"/g) || []).length, 0);

// 4. Kiểm tra getDifficultyBadgeClass
assert.strictEqual(Utils.getDifficultyBadgeClass("Dễ"), "badge-easy");
assert.strictEqual(Utils.getDifficultyBadgeClass("Trung bình"), "badge-medium");
assert.strictEqual(Utils.getDifficultyBadgeClass("Khó"), "badge-hard");
assert.strictEqual(Utils.getDifficultyBadgeClass("Khác"), "badge-easy");

// 5. Kiểm tra getStatusLabel (chuyển sang object cùng realm Node trước khi deepStrictEqual)
assert.deepStrictEqual({ ...Utils.getStatusLabel("approved") }, { text: "Đã duyệt", cls: "status-approved" });
assert.deepStrictEqual({ ...Utils.getStatusLabel("pending") }, { text: "Chờ duyệt", cls: "status-pending" });
assert.deepStrictEqual({ ...Utils.getStatusLabel("rejected") }, { text: "Từ chối", cls: "status-rejected" });

console.log("PASS: Toàn bộ unit test cho js/utils.js đã đạt (5/5 nhóm).");
