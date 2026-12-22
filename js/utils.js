/**
 * js/utils.js
 * Các hàm tiện ích dùng chung cho cả trang Người dùng (index.html) và Quản trị (admin.html).
 */

window.CookBookUtils = (function () {
  // Ảnh dự phòng dạng SVG data URI khi link ảnh bị lỗi hoặc không tải được
  const FALLBACK_IMAGE =
    "data:image/svg+xml;charset=UTF-8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
        <rect width="600" height="400" fill="#FCD5CE"/>
        <text x="50%" y="46%" dominant-baseline="middle" text-anchor="middle" font-size="54">🍳</text>
        <text x="50%" y="62%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="20" fill="#3D405B">CookBook Recipe</text>
      </svg>`
    );

  const FALLBACK_AVATAR =
    "data:image/svg+xml;charset=UTF-8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">
        <rect width="100" height="100" rx="50" fill="#B7E4C7"/>
        <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-size="42">👩‍🍳</text>
      </svg>`
    );

  // Chống lỗi bảo mật XSS: mã hóa ký tự HTML đặc biệt trước khi chèn vào innerHTML
  function escapeHtml(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDate(isoStr) {
    if (!isoStr) return "";
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    });
  }

  function renderStars(rating) {
    const rounded = Math.round(Number(rating) || 0);
    let html = "";
    for (let i = 1; i <= 5; i++) {
      html += `<span class="star ${i <= rounded ? "filled" : ""}">★</span>`;
    }
    return html;
  }

  function getDifficultyBadgeClass(difficulty) {
    switch (difficulty) {
      case "Dễ":
        return "badge-easy";
      case "Trung bình":
        return "badge-medium";
      case "Khó":
        return "badge-hard";
      default:
        return "badge-easy";
    }
  }

  function getStatusLabel(status) {
    switch (status) {
      case "approved":
        return { text: "Đã duyệt", cls: "status-approved" };
      case "pending":
        return { text: "Chờ duyệt", cls: "status-pending" };
      case "rejected":
        return { text: "Từ chối", cls: "status-rejected" };
      default:
        return { text: status, cls: "" };
    }
  }

  // Hiển thị thông báo Toast góc phải màn hình
  function showToast(message, type = "success") {
    let container = document.getElementById("toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "toast-container";
      container.className = "toast-container";
      document.body.appendChild(container);
    }

    const icons = {
      success: "✅",
      error: "❌",
      warning: "⚠️",
      info: "💡"
    };

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span class="toast-icon">${icons[type] || "💡"}</span><span class="toast-msg">${escapeHtml(message)}</span>`;
    container.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.add("show");
    });

    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }

  return {
    FALLBACK_IMAGE,
    FALLBACK_AVATAR,
    escapeHtml,
    formatDate,
    renderStars,
    getDifficultyBadgeClass,
    getStatusLabel,
    showToast
  };
})();
