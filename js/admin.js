/**
 * js/admin.js
 * Controller & UI Logic cho Trang Quản trị viên (admin.html).
 */

(function () {
  const Store = window.CookBookStore;
  const Utils = window.CookBookUtils;

  const state = {
    activeTab: "overview", // 'overview' | 'approvals' | 'recipes' | 'categories' | 'users' | 'comments'
    recipeSearch: ""
  };

  const gateEl = document.getElementById("admin-gate");
  const dashEl = document.getElementById("admin-dashboard");
  const contentEl = document.getElementById("admin-content");
  const titleEl = document.getElementById("admin-page-title");

  const recipeModal = document.getElementById("admin-recipe-modal");
  const catModal = document.getElementById("admin-cat-modal");
  const previewModal = document.getElementById("admin-preview-modal");

  async function init() {
    await Store.init();
    bindEvents();
    checkAdminAccess();
  }

  // Kiểm tra quyền Admin: chỉ cho vào Dashboard khi role === "admin"
  function checkAdminAccess() {
    const user = Store.getCurrentUser();
    if (!user || user.role !== "admin") {
      gateEl.classList.remove("hidden");
      dashEl.classList.add("hidden");
      return;
    }

    gateEl.classList.add("hidden");
    dashEl.classList.remove("hidden");
    document.getElementById("admin-user-label").textContent = `🛡️ ${user.name}`;
    updatePendingBadge();
    renderTab();
  }

  // Cập nhật số lượng bài đang chờ duyệt lên huy hiệu (badge) ở Sidebar
  function updatePendingBadge() {
    const pendingCount = Store.getRecipes().filter((r) => r.status === "pending").length;
    const badge = document.getElementById("pending-badge");
    badge.textContent = pendingCount;
    badge.style.display = pendingCount > 0 ? "inline-block" : "none";
  }

  function bindEvents() {
    // Đăng nhập tại Admin Gate
    document.getElementById("admin-login-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("adm-email").value;
      const pass = document.getElementById("adm-pass").value;
      const res = await Store.login(email, pass);
      if (!res.ok) {
        Utils.showToast(res.message, "error");
        return;
      }
      if (res.user.role !== "admin") {
        Utils.showToast("Tài khoản này không có quyền Quản trị viên!", "error");
        return;
      }
      Utils.showToast("Đăng nhập Admin thành công!", "success");
      checkAdminAccess();
    });

    document.getElementById("quick-admin-login").addEventListener("click", async () => {
      const res = await Store.login("admin", "123456");
      if (res.ok) {
        Utils.showToast("Đã đăng nhập tài khoản Admin (Nguyễn Phương Anh)!", "success");
        checkAdminAccess();
      } else {
        Utils.showToast(res.message || "Đăng nhập thất bại", "error");
      }
    });

    // Chuyển tab Sidebar
    document.querySelectorAll(".admin-nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeTab = btn.getAttribute("data-tab");
        document.querySelectorAll(".admin-nav-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        document.getElementById("admin-sidebar").classList.remove("open");
        renderTab();
      });
    });

    document.getElementById("mobile-admin-toggle").addEventListener("click", () => {
      document.getElementById("admin-sidebar").classList.toggle("open");
    });

    document.getElementById("admin-logout-btn").addEventListener("click", () => {
      Store.logout();
      Utils.showToast("Đã đăng xuất Admin.", "info");
      checkAdminAccess();
    });

    document.getElementById("reset-demo-btn").addEventListener("click", async () => {
      if (!confirm("Khôi phục toàn bộ dữ liệu về mặc định ban đầu?")) return;
      await Store.resetDemoData();
      await Store.login("admin", "123456");
      Utils.showToast("Đã khôi phục dữ liệu mẫu!", "success");
      updatePendingBadge();
      renderTab();
    });

    // Đóng Modal Món ăn, Danh mục & Xem trước công thức
    document.getElementById("close-recipe-modal").addEventListener("click", () => recipeModal.classList.add("hidden"));
    document.getElementById("close-cat-modal").addEventListener("click", () => catModal.classList.add("hidden"));
    document.getElementById("close-preview-modal").addEventListener("click", () => previewModal.classList.add("hidden"));
    previewModal.addEventListener("click", (e) => {
      if (e.target === previewModal) previewModal.classList.add("hidden");
    });

    // Submit Form Món ăn
    document.getElementById("admin-recipe-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const currentUser = Store.getCurrentUser();
      const id = document.getElementById("adm-rec-id").value || null;
      const payload = {
        id,
        title: document.getElementById("adm-rec-title").value,
        categoryId: document.getElementById("adm-rec-category").value,
        cookTime: document.getElementById("adm-rec-time").value,
        servings: document.getElementById("adm-rec-servings").value,
        difficulty: document.getElementById("adm-rec-difficulty").value,
        status: document.getElementById("adm-rec-status").value,
        image: document.getElementById("adm-rec-image").value.trim() || Utils.FALLBACK_IMAGE,
        featured: document.getElementById("adm-rec-featured").checked,
        description: document.getElementById("adm-rec-desc").value,
        ingredients: document
          .getElementById("adm-rec-ingredients")
          .value.split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        steps: document
          .getElementById("adm-rec-steps")
          .value.split("\n")
          .map((s) => s.trim())
          .filter(Boolean)
      };

      const res = await Store.saveRecipe(payload, currentUser);
      if (res.ok) {
        Utils.showToast(id ? "Đã cập nhật món ăn!" : "Đã thêm món ăn mới!", "success");
        recipeModal.classList.add("hidden");
        updatePendingBadge();
        renderTab();
      } else {
        Utils.showToast(res.message, "error");
      }
    });

    // Submit Form Danh mục
    document.getElementById("admin-cat-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const id = document.getElementById("adm-cat-id").value || null;
      const res = await Store.saveCategory({
        id,
        name: document.getElementById("adm-cat-name").value,
        icon: document.getElementById("adm-cat-icon").value,
        description: document.getElementById("adm-cat-desc").value
      });
      if (res.ok) {
        Utils.showToast(id ? "Đã cập nhật danh mục!" : "Đã thêm danh mục mới!", "success");
        catModal.classList.add("hidden");
        renderTab();
      } else {
        Utils.showToast(res.message, "error");
      }
    });
  }

  // Điều hướng nội dung bên phải theo tab đang chọn ở Sidebar
  function renderTab() {
    const titles = {
      overview: "Thống kê tổng quan",
      approvals: "Duyệt công thức người dùng",
      recipes: "Quản lý món ăn",
      categories: "Quản lý danh mục",
      users: "Quản lý người dùng",
      comments: "Quản lý bình luận"
    };
    titleEl.textContent = titles[state.activeTab] || "Quản trị";

    switch (state.activeTab) {
      case "overview":
        renderOverview();
        break;
      case "approvals":
        renderApprovals();
        break;
      case "recipes":
        renderRecipes();
        break;
      case "categories":
        renderCategories();
        break;
      case "users":
        renderUsers();
        break;
      case "comments":
        renderComments();
        break;
    }
  }

  // ==================== 1. OVERVIEW ====================
  function renderOverview() {
    const stats = Store.getDashboardStats();
    const pendingList = Store.getRecipes().filter((r) => r.status === "pending");

    contentEl.innerHTML = `
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon mint">👥</div>
          <div class="stat-info">
            <div class="stat-value">${stats.totalUsers}</div>
            <div class="stat-title">Tổng người dùng</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon peach">🍲</div>
          <div class="stat-info">
            <div class="stat-value">${stats.totalRecipes}</div>
            <div class="stat-title">Tổng số món ăn (${stats.approvedRecipes} đã duyệt)</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon butter">❤️</div>
          <div class="stat-info">
            <div class="stat-value">${stats.totalFavorites}</div>
            <div class="stat-title">Tổng lượt yêu thích</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon lavender">💬</div>
          <div class="stat-info">
            <div class="stat-value">${stats.totalComments}</div>
            <div class="stat-title">Tổng bình luận</div>
          </div>
        </div>
      </div>

      <div class="table-card">
        <div class="table-toolbar">
          <div>
            <h3 style="font-weight: 800;">⏳ Công thức đang chờ duyệt (${pendingList.length})</h3>
            <p style="font-size: 0.86rem; color: var(--text-secondary);">Xử lý nhanh các công thức mới do thành viên gửi lên</p>
          </div>
          <button class="btn btn-primary btn-sm" id="goto-approvals-btn">Xem tất cả chờ duyệt</button>
        </div>
        ${renderApprovalTable(pendingList)}
      </div>
    `;

    document.getElementById("goto-approvals-btn")?.addEventListener("click", () => {
      document.querySelector('[data-tab="approvals"]').click();
    });
    bindApprovalActions();
  }

  // ==================== 2. APPROVALS ====================
  function renderApprovals() {
    const pendingList = Store.getRecipes().filter((r) => r.status === "pending");
    const rejectedList = Store.getRecipes().filter((r) => r.status === "rejected");

    contentEl.innerHTML = `
      <div class="table-card" style="margin-bottom: 24px;">
        <div class="table-toolbar">
          <h3 style="font-weight: 800;">⏳ Danh sách chờ duyệt (${pendingList.length})</h3>
        </div>
        ${renderApprovalTable(pendingList)}
      </div>

      <div class="table-card">
        <div class="table-toolbar">
          <h3 style="font-weight: 800;">🚫 Đã từ chối (${rejectedList.length})</h3>
        </div>
        ${renderApprovalTable(rejectedList, true)}
      </div>
    `;
    bindApprovalActions();
  }

  // Render bảng danh sách công thức chờ duyệt / bị từ chối kèm nút Xem, Duyệt, Từ chối
  function renderApprovalTable(list, isRejected = false) {
    if (list.length === 0) {
      return `<div style="padding: 32px; text-align: center; color: var(--text-secondary);">
        ${isRejected ? "Không có công thức nào bị từ chối." : "🎉 Tuyệt vời! Không có công thức nào đang chờ duyệt."}
      </div>`;
    }
    return `
      <div class="table-responsive">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Món ăn</th>
              <th>Danh mục</th>
              <th>Tác giả</th>
              <th>Ngày gửi</th>
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            ${list
              .map((r) => {
                const cat = Store.getCategoryById(r.categoryId);
                return `
                  <tr>
                    <td>
                      <div class="js-preview-rec" data-id="${r.id}" style="display:flex; align-items:center; gap:12px; cursor:pointer;" title="Nhấn để xem chi tiết nguyên liệu &amp; các bước">
                        <img class="table-thumb" src="${Utils.escapeHtml(r.image || Utils.FALLBACK_IMAGE)}"
                          onerror="this.onerror=null;this.src='${Utils.FALLBACK_IMAGE}'" />
                        <div>
                          <strong style="color: var(--text-primary); text-decoration: underline dotted var(--peach-dark);">${Utils.escapeHtml(r.title)}</strong>
                          <div style="font-size:0.8rem; color: var(--text-secondary);">⏱️ ${r.cookTime} phút • ${Utils.escapeHtml(r.difficulty)}</div>
                        </div>
                      </div>
                    </td>
                    <td>${cat ? `${cat.icon} ${Utils.escapeHtml(cat.name)}` : "-"}</td>
                    <td>${Utils.escapeHtml(r.authorName)}</td>
                    <td>${Utils.formatDate(r.createdAt)}</td>
                    <td>
                      <div class="table-actions">
                        <button class="btn btn-outline btn-sm js-preview-rec" data-id="${r.id}">👁️ Xem</button>
                        <button class="btn btn-secondary btn-sm js-approve-rec" data-id="${r.id}">✅ Duyệt</button>
                        ${!isRejected ? `<button class="btn btn-danger btn-sm js-reject-rec" data-id="${r.id}">❌ Từ chối</button>` : ""}
                      </div>
                    </td>
                  </tr>
                `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function bindApprovalActions() {
    document.querySelectorAll(".js-preview-rec").forEach((el) => {
      el.addEventListener("click", () => {
        openPreviewModal(el.getAttribute("data-id"));
      });
    });
    document.querySelectorAll(".js-approve-rec").forEach((btn) => {
      btn.addEventListener("click", async () => {
        await Store.updateRecipeStatus(btn.getAttribute("data-id"), "approved");
        Utils.showToast("Đã duyệt công thức! Món ăn đã hiển thị trên trang chủ.", "success");
        updatePendingBadge();
        renderTab();
      });
    });
    document.querySelectorAll(".js-reject-rec").forEach((btn) => {
      btn.addEventListener("click", async () => {
        await Store.updateRecipeStatus(btn.getAttribute("data-id"), "rejected");
        Utils.showToast("Đã từ chối công thức.", "warning");
        updatePendingBadge();
        renderTab();
      });
    });
  }

  // Mở Modal xem trước đầy đủ nguyên liệu & các bước để Admin kiểm tra trước khi duyệt
  function openPreviewModal(recipeId) {
    const r = Store.getRecipeById(recipeId);
    if (!r) return;
    const cat = Store.getCategoryById(r.categoryId);
    const st = Utils.getStatusLabel(r.status);
    const bodyEl = document.getElementById("admin-preview-body");

    bodyEl.innerHTML = `
      <div style="display:flex; gap:18px; flex-wrap:wrap; margin-bottom:18px;">
        <img
          src="${Utils.escapeHtml(r.image || Utils.FALLBACK_IMAGE)}"
          alt="${Utils.escapeHtml(r.title)}"
          style="width:220px; height:160px; object-fit:cover; border-radius:12px; flex-shrink:0; background:var(--peach-light);"
          onerror="this.onerror=null;this.src='${Utils.FALLBACK_IMAGE}'"
        />
        <div style="flex:1; min-width:220px;">
          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:8px;">
            <span class="badge ${st.cls}">${st.text}</span>
            <span class="badge badge-easy">${cat ? `${cat.icon} ${Utils.escapeHtml(cat.name)}` : "🍽️ Món ngon"}</span>
          </div>
          <h2 style="font-weight:800; font-size:1.35rem; margin-bottom:6px;">${Utils.escapeHtml(r.title)}</h2>
          <p style="font-size:0.9rem; color:var(--text-secondary); margin-bottom:10px;">${Utils.escapeHtml(r.description)}</p>
          <div style="display:flex; gap:14px; flex-wrap:wrap; font-size:0.86rem; color:var(--text-secondary);">
            <span>👩‍🍳 <strong>${Utils.escapeHtml(r.authorName)}</strong></span>
            <span>⏱️ ${r.cookTime} phút</span>
            <span>🍽️ ${r.servings} người</span>
            <span>🎯 ${Utils.escapeHtml(r.difficulty)}</span>
          </div>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1.2fr; gap:16px; margin-bottom:18px;" class="preview-grid">
        <div style="background:var(--bg-soft); padding:14px 16px; border-radius:12px; border:1px solid var(--peach-light);">
          <h4 style="font-weight:800; margin-bottom:10px;">🧺 Nguyên liệu (${(r.ingredients || []).length})</h4>
          <ul style="padding-left:18px; display:flex; flex-direction:column; gap:6px; font-size:0.9rem;">
            ${(r.ingredients || []).map((ing) => `<li>${Utils.escapeHtml(ing)}</li>`).join("")}
          </ul>
        </div>
        <div style="background:var(--bg-cream); padding:14px 16px; border-radius:12px; border:1px solid var(--border-color);">
          <h4 style="font-weight:800; margin-bottom:10px;">👩‍🍳 Các bước thực hiện (${(r.steps || []).length})</h4>
          <ol style="padding-left:18px; display:flex; flex-direction:column; gap:8px; font-size:0.9rem;">
            ${(r.steps || []).map((step) => `<li>${Utils.escapeHtml(step)}</li>`).join("")}
          </ol>
        </div>
      </div>

      <div style="display:flex; justify-content:flex-end; gap:10px; flex-wrap:wrap; padding-top:12px; border-top:1px solid var(--border-color);">
        ${
          r.status !== "approved"
            ? `<button type="button" class="btn btn-secondary btn-sm" id="modal-approve-btn">✅ Duyệt công thức</button>`
            : ""
        }
        ${
          r.status === "pending"
            ? `<button type="button" class="btn btn-danger btn-sm" id="modal-reject-btn">❌ Từ chối</button>`
            : ""
        }
        <button type="button" class="btn btn-outline btn-sm" id="modal-close-preview-btn">Đóng</button>
      </div>
    `;

    document.getElementById("modal-close-preview-btn").addEventListener("click", () => {
      previewModal.classList.add("hidden");
    });

    document.getElementById("modal-approve-btn")?.addEventListener("click", async () => {
      await Store.updateRecipeStatus(r.id, "approved");
      Utils.showToast("Đã duyệt công thức! Món ăn đã hiển thị trên trang chủ.", "success");
      previewModal.classList.add("hidden");
      updatePendingBadge();
      renderTab();
    });

    document.getElementById("modal-reject-btn")?.addEventListener("click", async () => {
      await Store.updateRecipeStatus(r.id, "rejected");
      Utils.showToast("Đã từ chối công thức.", "warning");
      previewModal.classList.add("hidden");
      updatePendingBadge();
      renderTab();
    });

    previewModal.classList.remove("hidden");
  }

  // ==================== 3. MANAGE RECIPES ====================
  // Render bảng quản lý toàn bộ món ăn (tìm kiếm theo tên/tác giả + Thêm/Sửa/Xóa)
  function renderRecipes() {
    const kw = state.recipeSearch.trim().toLowerCase();
    const recipes = Store.getRecipes().filter((r) =>
      kw ? r.title.toLowerCase().includes(kw) || r.authorName.toLowerCase().includes(kw) : true
    );

    contentEl.innerHTML = `
      <div class="table-card">
        <div class="table-toolbar">
          <input
            type="text"
            id="adm-recipe-search"
            class="form-control"
            style="max-width: 300px;"
            placeholder="🔍 Tìm tên món hoặc tác giả..."
            value="${Utils.escapeHtml(state.recipeSearch)}"
          />
          <button class="btn btn-primary btn-sm" id="adm-add-recipe-btn">+ Thêm món ăn mới</button>
        </div>
        <div class="table-responsive">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Món ăn</th>
                <th>Danh mục</th>
                <th>Tác giả</th>
                <th>Trạng thái</th>
                <th>Yêu thích</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              ${recipes
                .map((r) => {
                  const cat = Store.getCategoryById(r.categoryId);
                  const st = Utils.getStatusLabel(r.status);
                  return `
                    <tr>
                      <td>
                        <div class="js-adm-preview-rec" data-id="${r.id}" style="display:flex; align-items:center; gap:12px; cursor:pointer;" title="Nhấn để xem chi tiết">
                          <img class="table-thumb" src="${Utils.escapeHtml(r.image || Utils.FALLBACK_IMAGE)}"
                            onerror="this.onerror=null;this.src='${Utils.FALLBACK_IMAGE}'" />
                          <div>
                            <strong style="text-decoration: underline dotted var(--peach-dark);">${Utils.escapeHtml(r.title)}</strong>
                            ${r.featured ? `<span class="badge badge-medium" style="margin-left:4px;">🌟 Nổi bật</span>` : ""}
                            <div style="font-size:0.8rem; color: var(--text-secondary);">⏱️ ${r.cookTime} phút • ${Utils.escapeHtml(r.difficulty)}</div>
                          </div>
                        </div>
                      </td>
                      <td>${cat ? `${cat.icon} ${Utils.escapeHtml(cat.name)}` : "-"}</td>
                      <td>${Utils.escapeHtml(r.authorName)}</td>
                      <td><span class="badge ${st.cls}">${st.text}</span></td>
                      <td>❤️ ${r.likesCount || 0}</td>
                      <td>
                        <div class="table-actions">
                          <button class="btn btn-outline btn-sm js-adm-edit-rec" data-id="${r.id}">✏️ Sửa</button>
                          <button class="btn btn-danger btn-sm js-adm-del-rec" data-id="${r.id}">🗑️ Xóa</button>
                        </div>
                      </td>
                    </tr>
                  `;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    const searchInput = document.getElementById("adm-recipe-search");
    searchInput.addEventListener("input", (e) => {
      state.recipeSearch = e.target.value;
      renderRecipes();
      const el = document.getElementById("adm-recipe-search");
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    });

    document.getElementById("adm-add-recipe-btn").addEventListener("click", () => openRecipeModal());
    document.querySelectorAll(".js-adm-preview-rec").forEach((el) => {
      el.addEventListener("click", () => openPreviewModal(el.getAttribute("data-id")));
    });
    document.querySelectorAll(".js-adm-edit-rec").forEach((btn) => {
      btn.addEventListener("click", () => openRecipeModal(btn.getAttribute("data-id")));
    });
    document.querySelectorAll(".js-adm-del-rec").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (!confirm("Xóa món ăn này vĩnh viễn?")) return;
        await Store.deleteRecipe(btn.getAttribute("data-id"), Store.getCurrentUser());
        Utils.showToast("Đã xóa món ăn.", "info");
        updatePendingBadge();
        renderRecipes();
      });
    });
  }

  function openRecipeModal(recipeId = null) {
    const categories = Store.getCategories();
    const catSelect = document.getElementById("adm-rec-category");
    catSelect.innerHTML = categories
      .map((c) => `<option value="${c.id}">${c.icon} ${Utils.escapeHtml(c.name)}</option>`)
      .join("");

    const recipe = recipeId ? Store.getRecipeById(recipeId) : null;
    document.getElementById("recipe-modal-title").textContent = recipe ? "Chỉnh sửa món ăn" : "Thêm món ăn mới";
    document.getElementById("adm-rec-id").value = recipe ? recipe.id : "";
    document.getElementById("adm-rec-title").value = recipe ? recipe.title : "";
    document.getElementById("adm-rec-category").value = recipe ? recipe.categoryId : categories[0]?.id || "";
    document.getElementById("adm-rec-time").value = recipe ? recipe.cookTime : 25;
    document.getElementById("adm-rec-servings").value = recipe ? recipe.servings : 2;
    document.getElementById("adm-rec-difficulty").value = recipe ? recipe.difficulty : "Dễ";
    document.getElementById("adm-rec-status").value = recipe ? recipe.status : "approved";
    document.getElementById("adm-rec-image").value = recipe && !recipe.image.startsWith("data:") ? recipe.image : "";
    document.getElementById("adm-rec-featured").checked = recipe ? Boolean(recipe.featured) : false;
    document.getElementById("adm-rec-desc").value = recipe ? recipe.description : "";
    document.getElementById("adm-rec-ingredients").value = recipe ? (recipe.ingredients || []).join("\n") : "";
    document.getElementById("adm-rec-steps").value = recipe ? (recipe.steps || []).join("\n") : "";

    recipeModal.classList.remove("hidden");
  }

  // ==================== 4. MANAGE CATEGORIES ====================
  // Render bảng quản lý danh mục món ăn (Thêm/Sửa/Xóa; không cho xóa danh mục đang có món sử dụng)
  function renderCategories() {
    const categories = Store.getCategories();
    const recipes = Store.getRecipes();

    contentEl.innerHTML = `
      <div class="table-card">
        <div class="table-toolbar">
          <h3 style="font-weight: 800;">📂 Danh sách danh mục (${categories.length})</h3>
          <button class="btn btn-primary btn-sm" id="adm-add-cat-btn">+ Thêm danh mục</button>
        </div>
        <div class="table-responsive">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Biểu tượng</th>
                <th>Tên danh mục</th>
                <th>Mô tả</th>
                <th>Số món ăn</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              ${categories
                .map((c) => {
                  const count = recipes.filter((r) => r.categoryId === c.id).length;
                  return `
                    <tr>
                      <td style="font-size: 1.5rem;">${c.icon}</td>
                      <td><strong>${Utils.escapeHtml(c.name)}</strong></td>
                      <td style="color: var(--text-secondary);">${Utils.escapeHtml(c.description)}</td>
                      <td><span class="badge badge-easy">${count} món</span></td>
                      <td>
                        <div class="table-actions">
                          <button class="btn btn-outline btn-sm js-edit-cat" data-id="${c.id}">✏️ Sửa</button>
                          <button class="btn btn-danger btn-sm js-del-cat" data-id="${c.id}">🗑️ Xóa</button>
                        </div>
                      </td>
                    </tr>
                  `;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById("adm-add-cat-btn").addEventListener("click", () => openCatModal());
    document.querySelectorAll(".js-edit-cat").forEach((btn) => {
      btn.addEventListener("click", () => openCatModal(btn.getAttribute("data-id")));
    });
    document.querySelectorAll(".js-del-cat").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (!confirm("Bạn có chắc muốn xóa danh mục này?")) return;
        const res = await Store.deleteCategory(btn.getAttribute("data-id"));
        if (!res.ok) {
          Utils.showToast(res.message, "error");
          return;
        }
        Utils.showToast("Đã xóa danh mục.", "info");
        renderCategories();
      });
    });
  }

  function openCatModal(catId = null) {
    const cat = catId ? Store.getCategoryById(catId) : null;
    document.getElementById("cat-modal-title").textContent = cat ? "Chỉnh sửa danh mục" : "Thêm danh mục mới";
    document.getElementById("adm-cat-id").value = cat ? cat.id : "";
    document.getElementById("adm-cat-name").value = cat ? cat.name : "";
    document.getElementById("adm-cat-icon").value = cat ? cat.icon : "🍽️";
    document.getElementById("adm-cat-desc").value = cat ? cat.description : "";
    catModal.classList.remove("hidden");
  }

  // ==================== 5. MANAGE USERS ====================
  // Render bảng quản lý người dùng (cho phép Khóa hoặc Mở khóa tài khoản thành viên)
  function renderUsers() {
    const users = Store.getUsers();

    contentEl.innerHTML = `
      <div class="table-card">
        <div class="table-toolbar">
          <h3 style="font-weight: 800;">👥 Danh sách tài khoản (${users.length})</h3>
        </div>
        <div class="table-responsive">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Thành viên</th>
                <th>Email</th>
                <th>Vai trò</th>
                <th>Trạng thái</th>
                <th>Ngày tham gia</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              ${users
                .map(
                  (u) => `
                  <tr>
                    <td>
                      <div style="display:flex; align-items:center; gap:10px;">
                        <img src="${Utils.escapeHtml(u.avatar || Utils.FALLBACK_AVATAR)}"
                          style="width:36px; height:36px; border-radius:50%; object-fit:cover;"
                          onerror="this.onerror=null;this.src='${Utils.FALLBACK_AVATAR}'" />
                        <strong>${Utils.escapeHtml(u.name)}</strong>
                      </div>
                    </td>
                    <td>${Utils.escapeHtml(u.email)}</td>
                    <td>
                      <span class="badge ${u.role === "admin" ? "badge-hard" : "badge-easy"}">
                        ${u.role === "admin" ? "Admin" : "Thành viên"}
                      </span>
                    </td>
                    <td>
                      <span class="badge ${u.status === "active" ? "status-approved" : "status-rejected"}">
                        ${u.status === "active" ? "Hoạt động" : "Đã khóa"}
                      </span>
                    </td>
                    <td>${Utils.formatDate(u.createdAt)}</td>
                    <td>
                      ${
                        u.role === "admin"
                          ? `<span style="color: var(--text-muted); font-size:0.82rem;">Mặc định</span>`
                          : `<button class="btn ${u.status === "active" ? "btn-danger" : "btn-secondary"} btn-sm js-toggle-user" data-id="${u.id}">
                               ${u.status === "active" ? "🔒 Khóa tài khoản" : "🔓 Mở khóa"}
                             </button>`
                      }
                    </td>
                  </tr>
                `
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.querySelectorAll(".js-toggle-user").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const res = await Store.toggleUserStatus(btn.getAttribute("data-id"));
        if (res.ok) {
          Utils.showToast(
            res.user.status === "locked" ? `Đã khóa tài khoản ${res.user.name}` : `Đã mở khóa tài khoản ${res.user.name}`,
            "info"
          );
          renderUsers();
        } else {
          Utils.showToast(res.message, "error");
        }
      });
    });
  }

  // ==================== 6. MANAGE COMMENTS ====================
  // Render bảng quản lý toàn bộ bình luận và đánh giá sao (cho phép Admin xóa bình luận vi phạm)
  function renderComments() {
    const comments = Store.getComments().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    contentEl.innerHTML = `
      <div class="table-card">
        <div class="table-toolbar">
          <h3 style="font-weight: 800;">💬 Toàn bộ bình luận &amp; đánh giá (${comments.length})</h3>
        </div>
        <div class="table-responsive">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Người bình luận</th>
                <th>Món ăn</th>
                <th>Đánh giá</th>
                <th>Nội dung</th>
                <th>Ngày gửi</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              ${
                comments.length > 0
                  ? comments
                      .map((c) => {
                        const rec = Store.getRecipeById(c.recipeId);
                        return `
                          <tr>
                            <td><strong>${Utils.escapeHtml(c.userName)}</strong></td>
                            <td>${rec ? Utils.escapeHtml(rec.title) : "<em>Đã xóa</em>"}</td>
                            <td>${Utils.renderStars(c.rating)}</td>
                            <td style="max-width: 320px;">${Utils.escapeHtml(c.content)}</td>
                            <td>${Utils.formatDate(c.createdAt)}</td>
                            <td>
                              <button class="btn btn-danger btn-sm js-del-cmt" data-id="${c.id}">🗑️ Xóa</button>
                            </td>
                          </tr>
                        `;
                      })
                      .join("")
                  : `<tr><td colspan="6" style="text-align:center; padding: 28px; color: var(--text-secondary);">Chưa có bình luận nào.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.querySelectorAll(".js-del-cmt").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (!confirm("Xóa bình luận này?")) return;
        await Store.deleteComment(btn.getAttribute("data-id"));
        Utils.showToast("Đã xóa bình luận.", "info");
        renderComments();
      });
    });
  }

  init();
})();
