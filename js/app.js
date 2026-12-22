/**
 * js/app.js
 * Controller & UI Logic cho trang Người dùng (index.html).
 */

(function () {
  const Store = window.CookBookStore;
  const Utils = window.CookBookUtils;

  const state = {
    currentView: "home", // 'home' | 'detail' | 'saved' | 'create' | 'my-recipes' | 'profile'
    selectedRecipeId: null,
    editingRecipeId: null,
    filters: {
      keyword: "",
      categoryId: "all",
      timeRange: "all", // 'all' | 'under15' | '15to30' | 'over30'
      difficulty: "all" // 'all' | 'Dễ' | 'Trung bình' | 'Khó'
    },
    selectedRating: 5,
    uploadedImageData: ""
  };

  const mainEl = document.getElementById("app-main");
  const authModal = document.getElementById("auth-modal");

  // ==================== INITIALIZATION ====================
  async function init() {
    await Store.init();
    bindGlobalEvents();
    syncNavbarAuth();
    render();
  }

  function bindGlobalEvents() {
    // Điều hướng Navbar
    document.querySelectorAll("[data-view]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        const view = el.getAttribute("data-view");
        navigateTo(view);
        document.getElementById("nav-links").classList.remove("open");
      });
    });

    // Menu mobile
    document.getElementById("mobile-menu-btn").addEventListener("click", () => {
      document.getElementById("nav-links").classList.toggle("open");
    });

    // Nút mở modal Auth
    document.getElementById("open-auth-btn").addEventListener("click", () => openAuthModal("login"));
    document.getElementById("close-auth-modal").addEventListener("click", closeAuthModal);
    authModal.addEventListener("click", (e) => {
      if (e.target === authModal) closeAuthModal();
    });

    // Chuyển tab Đăng nhập / Đăng ký
    document.querySelectorAll("[data-auth-tab]").forEach((tab) => {
      tab.addEventListener("click", () => switchAuthTab(tab.getAttribute("data-auth-tab")));
    });

    // Form Đăng nhập
    document.getElementById("login-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("login-email").value;
      const password = document.getElementById("login-password").value;
      const res = await Store.login(email, password);
      if (!res.ok) {
        Utils.showToast(res.message, "error");
        return;
      }
      Utils.showToast(`Chào mừng ${res.user.name} trở lại!`, "success");
      closeAuthModal();
      syncNavbarAuth();
      render();
    });

    // Form Đăng ký
    document.getElementById("register-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("reg-name").value;
      const email = document.getElementById("reg-email").value;
      const password = document.getElementById("reg-password").value;
      const res = await Store.register({ name, email, password });
      if (!res.ok) {
        Utils.showToast(res.message, "error");
        return;
      }
      Utils.showToast("Đăng ký tài khoản thành công!", "success");
      closeAuthModal();
      syncNavbarAuth();
      render();
    });

    // Nút đăng nhập nhanh tài khoản mẫu
    document.getElementById("demo-user-btn").addEventListener("click", async () => {
      const res = await Store.login("danghongtan@cookbook.vn", "123456");
      if (res.ok) {
        Utils.showToast("Đã đăng nhập tài khoản Đặng Hồng Tân!", "success");
        closeAuthModal();
        syncNavbarAuth();
        render();
      }
    });

    document.getElementById("demo-user2-btn")?.addEventListener("click", async () => {
      const res = await Store.login("nguyenthihuyennhu@cookbook.vn", "123456");
      if (res.ok) {
        Utils.showToast("Đã đăng nhập tài khoản Nguyễn Thị Huyền Như!", "success");
        closeAuthModal();
        syncNavbarAuth();
        render();
      }
    });

    document.getElementById("demo-admin-btn").addEventListener("click", async () => {
      const res = await Store.login("admin", "123456");
      if (res.ok) {
        Utils.showToast("Đã đăng nhập tài khoản Admin (Nguyễn Phương Anh)!", "success");
        closeAuthModal();
        syncNavbarAuth();
        render();
      }
    });

    // Đăng xuất
    document.getElementById("logout-btn").addEventListener("click", () => {
      Store.logout();
      Utils.showToast("Bạn đã đăng xuất.", "info");
      syncNavbarAuth();
      if (["saved", "create", "my-recipes", "profile"].includes(state.currentView)) {
        state.currentView = "home";
      }
      render();
    });

    // Nhấn vào User pill để vào Trang cá nhân
    document.getElementById("user-pill").addEventListener("click", () => {
      navigateTo("profile");
    });
  }

  // Bộ định tuyến (Router) chuyển view theo kiểu SPA không cần tải lại trang
  function navigateTo(view, options = {}) {
    const protectedViews = ["saved", "create", "my-recipes", "profile"];
    const currentUser = Store.getCurrentUser();

    // Chặn các trang yêu cầu đăng nhập và bật Modal Auth nếu chưa có phiên
    if (protectedViews.includes(view) && !currentUser) {
      Utils.showToast("Vui lòng đăng nhập để sử dụng tính năng này.", "warning");
      openAuthModal("login");
      return;
    }

    state.currentView = view;
    if (view === "detail" && options.recipeId) {
      state.selectedRecipeId = options.recipeId;
      Store.incrementRecipeViews(options.recipeId);
    }
    if (view === "create") {
      state.editingRecipeId = options.recipeId || null;
      state.uploadedImageData = "";
    }

    document.querySelectorAll(".nav-link").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-view") === view);
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
    render();
  }

  function syncNavbarAuth() {
    const user = Store.getCurrentUser();
    const openAuthBtn = document.getElementById("open-auth-btn");
    const userPill = document.getElementById("user-pill");
    const logoutBtn = document.getElementById("logout-btn");
    const savedCountEl = document.getElementById("saved-count");

    if (user) {
      openAuthBtn.classList.add("hidden");
      userPill.classList.remove("hidden");
      logoutBtn.classList.remove("hidden");
      document.getElementById("nav-user-name").textContent = user.name;
      const avatarImg = document.getElementById("nav-user-avatar");
      avatarImg.src = user.avatar || Utils.FALLBACK_AVATAR;
      avatarImg.onerror = () => (avatarImg.src = Utils.FALLBACK_AVATAR);

      const approvedIds = new Set(Store.getApprovedRecipes().map((r) => r.id));
      const validFavCount = (user.favorites || []).filter((id) => approvedIds.has(id)).length;
      savedCountEl.textContent = validFavCount;
    } else {
      openAuthBtn.classList.remove("hidden");
      userPill.classList.add("hidden");
      logoutBtn.classList.add("hidden");
      savedCountEl.textContent = "0";
    }
  }

  function openAuthModal(tab = "login") {
    switchAuthTab(tab);
    authModal.classList.remove("hidden");
  }

  function closeAuthModal() {
    authModal.classList.add("hidden");
  }

  function switchAuthTab(tab) {
    document.querySelectorAll("[data-auth-tab]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-auth-tab") === tab);
    });
    document.getElementById("login-form").classList.toggle("hidden", tab !== "login");
    document.getElementById("register-form").classList.toggle("hidden", tab !== "register");
  }

  // ==================== MAIN RENDER ROUTER ====================
  function render() {
    switch (state.currentView) {
      case "home":
        renderHome();
        break;
      case "detail":
        renderDetail(state.selectedRecipeId);
        break;
      case "saved":
        renderSavedRecipes();
        break;
      case "create":
        renderRecipeForm();
        break;
      case "my-recipes":
        renderMyRecipes();
        break;
      case "profile":
        renderProfile();
        break;
      default:
        renderHome();
    }
  }

  // ==================== 1. HOME & SEARCH/FILTER ====================
  // Kiểm tra xem người dùng có đang nhập từ khóa hoặc chọn bộ lọc nào không
  function isFiltering() {
    const f = state.filters;
    return f.keyword.trim() !== "" || f.categoryId !== "all" || f.timeRange !== "all" || f.difficulty !== "all";
  }

  // Lọc kết hợp theo: từ khóa (tên, mô tả, nguyên liệu) + danh mục + độ khó + khoảng thời gian nấu
  function getFilteredRecipes() {
    const f = state.filters;
    const kw = f.keyword.trim().toLowerCase();

    return Store.getApprovedRecipes().filter((r) => {
      if (kw) {
        const matchTitle = r.title.toLowerCase().includes(kw);
        const matchDesc = (r.description || "").toLowerCase().includes(kw);
        const matchIng = (r.ingredients || []).some((i) => i.toLowerCase().includes(kw));
        if (!matchTitle && !matchDesc && !matchIng) return false;
      }
      if (f.categoryId !== "all" && r.categoryId !== f.categoryId) return false;
      if (f.difficulty !== "all" && r.difficulty !== f.difficulty) return false;
      if (f.timeRange === "under15" && r.cookTime >= 15) return false;
      if (f.timeRange === "15to30" && (r.cookTime < 15 || r.cookTime > 30)) return false;
      if (f.timeRange === "over30" && r.cookTime <= 30) return false;
      return true;
    });
  }

  function renderHome() {
    const recipes = Store.getApprovedRecipes();
    const categories = Store.getCategories();
    const usersCount = Store.getUsers().length;
    const totalLikes = recipes.reduce((s, r) => s + (r.likesCount || 0), 0);

    const featured = recipes.filter((r) => r.featured).slice(0, 3);
    const latest = [...recipes]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 6);
    const popular = [...recipes]
      .sort((a, b) => (b.likesCount || 0) + (b.views || 0) * 0.1 - ((a.likesCount || 0) + (a.views || 0) * 0.1))
      .slice(0, 3);

    const filtering = isFiltering();
    const filteredList = filtering ? getFilteredRecipes() : [];

    mainEl.innerHTML = `
      <!-- Hero Banner -->
      <section class="hero">
        <div>
          <span class="hero-badge">✨ Bếp nhà ấm cúng • Công thức chuẩn vị</span>
          <h1>Nấu Ngon Mỗi Ngày Cùng Cộng Đồng CookBook</h1>
          <p>
            Khám phá hàng loạt công thức nấu ăn từ món Việt truyền thống đến món Âu hiện đại.
            Lưu món yêu thích, đánh giá và chia sẻ bí quyết bếp núc của riêng bạn!
          </p>
          <div class="hero-cta">
            <button class="btn btn-primary" id="hero-explore-btn">🔍 Khám phá công thức</button>
            <button class="btn btn-secondary" id="hero-create-btn">✍️ Chia sẻ món ngon</button>
          </div>
        </div>
        <div class="hero-visual">
          <div class="hero-stat-card">
            <div class="stat-num">${recipes.length}+</div>
            <div class="stat-label">Công thức chọn lọc</div>
          </div>
          <div class="hero-stat-card">
            <div class="stat-num">${categories.length}</div>
            <div class="stat-label">Danh mục phong phú</div>
          </div>
          <div class="hero-stat-card">
            <div class="stat-num">${usersCount}+</div>
            <div class="stat-label">Đầu bếp tại gia</div>
          </div>
          <div class="hero-stat-card">
            <div class="stat-num">${totalLikes}</div>
            <div class="stat-label">Lượt yêu thích</div>
          </div>
        </div>
      </section>

      <!-- Thanh Tìm kiếm & Bộ lọc kết hợp -->
      <section class="search-filter-box" id="explore-section">
        <div class="filter-grid">
          <div class="input-group">
            <span class="input-icon">🔍</span>
            <input
              type="text"
              id="filter-keyword"
              class="form-control"
              placeholder="Tìm tên món ăn hoặc nguyên liệu..."
              value="${Utils.escapeHtml(state.filters.keyword)}"
            />
          </div>

          <select id="filter-category" class="form-control">
            <option value="all">📂 Tất cả danh mục</option>
            ${categories
              .map(
                (c) =>
                  `<option value="${c.id}" ${state.filters.categoryId === c.id ? "selected" : ""}>${c.icon} ${Utils.escapeHtml(c.name)}</option>`
              )
              .join("")}
          </select>

          <select id="filter-time" class="form-control">
            <option value="all" ${state.filters.timeRange === "all" ? "selected" : ""}>⏱️ Mọi thời gian</option>
            <option value="under15" ${state.filters.timeRange === "under15" ? "selected" : ""}>Dưới 15 phút</option>
            <option value="15to30" ${state.filters.timeRange === "15to30" ? "selected" : ""}>15 – 30 phút</option>
            <option value="over30" ${state.filters.timeRange === "over30" ? "selected" : ""}>Trên 30 phút</option>
          </select>

          <select id="filter-difficulty" class="form-control">
            <option value="all" ${state.filters.difficulty === "all" ? "selected" : ""}>🎯 Mọi độ khó</option>
            <option value="Dễ" ${state.filters.difficulty === "Dễ" ? "selected" : ""}>Dễ</option>
            <option value="Trung bình" ${state.filters.difficulty === "Trung bình" ? "selected" : ""}>Trung bình</option>
            <option value="Khó" ${state.filters.difficulty === "Khó" ? "selected" : ""}>Khó</option>
          </select>

          <button class="btn btn-outline" id="reset-filter-btn">Đặt lại</button>
        </div>

        <div class="category-pills">
          <button class="cat-pill ${state.filters.categoryId === "all" ? "active" : ""}" data-cat="all">🍽️ Tất cả</button>
          ${categories
            .map(
              (c) => `
              <button class="cat-pill ${state.filters.categoryId === c.id ? "active" : ""}" data-cat="${c.id}">
                ${c.icon} ${Utils.escapeHtml(c.name)}
              </button>
            `
            )
            .join("")}
        </div>
      </section>

      ${
        filtering
          ? `
          <section class="section-block">
            <div class="section-header">
              <div>
                <h2 class="section-title">🔎 Kết quả tìm kiếm (${filteredList.length} món)</h2>
                <p class="section-subtitle">Hiển thị các công thức khớp với bộ lọc hiện tại</p>
              </div>
            </div>
            ${
              filteredList.length > 0
                ? `<div class="recipe-grid">${filteredList.map(renderRecipeCard).join("")}</div>`
                : `<div class="empty-state">
                     <div class="empty-icon">🥗</div>
                     <h3>Không tìm thấy món ăn phù hợp</h3>
                     <p style="color: var(--text-secondary); margin: 8px 0 16px;">Hãy thử từ khóa khác hoặc đặt lại bộ lọc nhé.</p>
                     <button class="btn btn-primary" id="empty-reset-btn">Xem tất cả món ăn</button>
                   </div>`
            }
          </section>
        `
          : `
          <!-- Khu vực 1: Món ăn nổi bật -->
          <section class="section-block">
            <div class="section-header">
              <div>
                <h2 class="section-title">🌟 Món ăn nổi bật</h2>
                <p class="section-subtitle">Những công thức được đầu bếp CookBook đề xuất</p>
              </div>
            </div>
            <div class="recipe-grid">${featured.map(renderRecipeCard).join("")}</div>
          </section>

          <!-- Khu vực 2: Công thức mới nhất -->
          <section class="section-block">
            <div class="section-header">
              <div>
                <h2 class="section-title">🆕 Công thức mới nhất</h2>
                <p class="section-subtitle">Cập nhật liên tục từ cộng đồng yêu bếp</p>
              </div>
            </div>
            <div class="recipe-grid">${latest.map(renderRecipeCard).join("")}</div>
          </section>

          <!-- Khu vực 3: Món ăn phổ biến -->
          <section class="section-block">
            <div class="section-header">
              <div>
                <h2 class="section-title">🔥 Món ăn phổ biến</h2>
                <p class="section-subtitle">Được yêu thích và xem nhiều nhất tuần qua</p>
              </div>
            </div>
            <div class="recipe-grid">${popular.map(renderRecipeCard).join("")}</div>
          </section>
        `
      }
    `;

    bindHomeEvents();
    bindRecipeCardEvents();
  }

  // Render 1 thẻ món ăn (Recipe Card) kèm badge danh mục, nút thả tim và điểm sao trung bình
  function renderRecipeCard(recipe) {
    const currentUser = Store.getCurrentUser();
    const category = Store.getCategoryById(recipe.categoryId);
    const ratingStats = Store.getRecipeRatingStats(recipe.id);
    const favored = Store.isFavorited(currentUser, recipe.id);

    return `
      <article class="recipe-card" data-recipe-id="${recipe.id}">
        <div class="recipe-thumb js-open-detail" data-id="${recipe.id}">
          <img
            src="${Utils.escapeHtml(recipe.image || Utils.FALLBACK_IMAGE)}"
            alt="${Utils.escapeHtml(recipe.title)}"
            onerror="this.onerror=null;this.src='${Utils.FALLBACK_IMAGE}'"
          />
          <span class="card-cat-badge">${category ? `${category.icon} ${Utils.escapeHtml(category.name)}` : "🍽️ Món ngon"}</span>
          <button
            class="card-fav-btn ${favored ? "active" : ""} js-toggle-fav"
            data-id="${recipe.id}"
            title="${favored ? "Bỏ yêu thích" : "Thêm vào yêu thích"}"
          >
            ${favored ? "❤️" : "🤍"}
          </button>
        </div>

        <div class="recipe-body">
          <h3 class="recipe-title js-open-detail" data-id="${recipe.id}">${Utils.escapeHtml(recipe.title)}</h3>
          <p class="recipe-desc">${Utils.escapeHtml(recipe.description)}</p>

          <div class="recipe-meta">
            <div class="meta-left">
              <span>⏱️ ${recipe.cookTime} phút</span>
              <span class="badge ${Utils.getDifficultyBadgeClass(recipe.difficulty)}">${Utils.escapeHtml(recipe.difficulty)}</span>
            </div>
            <div title="${ratingStats.count} đánh giá">
              <span class="star filled">★</span>
              <strong>${ratingStats.count > 0 ? ratingStats.avg : "Mới"}</strong>
              <span style="font-size:0.78rem;">(${recipe.likesCount || 0} ❤️)</span>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function bindHomeEvents() {
    document.getElementById("hero-explore-btn")?.addEventListener("click", () => {
      document.getElementById("explore-section").scrollIntoView({ behavior: "smooth" });
      document.getElementById("filter-keyword").focus();
    });

    document.getElementById("hero-create-btn")?.addEventListener("click", () => {
      navigateTo("create");
    });

    const kwInput = document.getElementById("filter-keyword");
    kwInput?.addEventListener("input", (e) => {
      state.filters.keyword = e.target.value;
      renderHome();
      // Giữ focus lại ô tìm kiếm sau khi render
      const newInput = document.getElementById("filter-keyword");
      if (newInput) {
        newInput.focus();
        newInput.setSelectionRange(newInput.value.length, newInput.value.length);
      }
    });

    document.getElementById("filter-category")?.addEventListener("change", (e) => {
      state.filters.categoryId = e.target.value;
      renderHome();
    });

    document.getElementById("filter-time")?.addEventListener("change", (e) => {
      state.filters.timeRange = e.target.value;
      renderHome();
    });

    document.getElementById("filter-difficulty")?.addEventListener("change", (e) => {
      state.filters.difficulty = e.target.value;
      renderHome();
    });

    document.querySelectorAll(".cat-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        state.filters.categoryId = pill.getAttribute("data-cat");
        renderHome();
      });
    });

    const resetFilters = () => {
      state.filters = { keyword: "", categoryId: "all", timeRange: "all", difficulty: "all" };
      renderHome();
    };
    document.getElementById("reset-filter-btn")?.addEventListener("click", resetFilters);
    document.getElementById("empty-reset-btn")?.addEventListener("click", resetFilters);
  }

  // Gắn sự kiện click mở trang chi tiết và nút tim (dùng stopPropagation để không kích hoạt click vào thẻ)
  function bindRecipeCardEvents() {
    document.querySelectorAll(".js-open-detail").forEach((el) => {
      el.addEventListener("click", () => {
        navigateTo("detail", { recipeId: el.getAttribute("data-id") });
      });
    });

    document.querySelectorAll(".js-toggle-fav").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        handleToggleFavorite(btn.getAttribute("data-id"));
      });
    });
  }

  // Xử lý thả tim / bỏ tim món ăn; nếu chưa đăng nhập thì mở Modal Đăng nhập
  async function handleToggleFavorite(recipeId) {
    const user = Store.getCurrentUser();
    if (!user) {
      Utils.showToast("Vui lòng đăng nhập để lưu món ăn yêu thích.", "warning");
      openAuthModal("login");
      return;
    }
    const res = await Store.toggleFavorite(user.id, recipeId);
    if (res.ok) {
      Utils.showToast(
        res.isFavorited ? "Đã thêm vào danh sách yêu thích ❤️" : "Đã bỏ khỏi danh sách yêu thích",
        res.isFavorited ? "success" : "info"
      );
      syncNavbarAuth();
      render();
    }
  }

  // ==================== 2. RECIPE DETAIL & COMMENTS ====================
  // Render trang chi tiết công thức: nguyên liệu (checklist), các bước nấu, bình luận & đánh giá 1-5 sao
  function renderDetail(recipeId) {
    const recipe = Store.getRecipeById(recipeId);
    if (!recipe) {
      mainEl.innerHTML = `<div class="empty-state" style="margin-top:32px;"><h3>Không tìm thấy công thức</h3><button class="btn btn-primary" onclick="location.reload()">Về trang chủ</button></div>`;
      return;
    }

    const currentUser = Store.getCurrentUser();
    const category = Store.getCategoryById(recipe.categoryId);
    const comments = Store.getCommentsByRecipe(recipe.id);
    const ratingStats = Store.getRecipeRatingStats(recipe.id);
    const favored = Store.isFavorited(currentUser, recipe.id);

    mainEl.innerHTML = `
      <div style="margin-top: 22px;">
        <button class="btn btn-outline btn-sm" id="back-home-btn">← Quay lại danh sách</button>
      </div>

      <article class="detail-container">
        <div class="detail-hero">
          <div class="detail-image">
            <img
              src="${Utils.escapeHtml(recipe.image || Utils.FALLBACK_IMAGE)}"
              alt="${Utils.escapeHtml(recipe.title)}"
              onerror="this.onerror=null;this.src='${Utils.FALLBACK_IMAGE}'"
            />
          </div>

          <div class="detail-info">
            <span class="badge badge-easy">${category ? `${category.icon} ${Utils.escapeHtml(category.name)}` : "🍽️ Món ngon"}</span>
            <h1>${Utils.escapeHtml(recipe.title)}</h1>
            <p style="color: var(--text-secondary); margin-bottom: 12px;">${Utils.escapeHtml(recipe.description)}</p>

            <div style="display:flex; align-items:center; gap:14px; flex-wrap:wrap; font-size:0.9rem; color: var(--text-secondary);">
              <span>👩‍🍳 Tác giả: <strong>${Utils.escapeHtml(recipe.authorName)}</strong></span>
              <span>📅 ${Utils.formatDate(recipe.createdAt)}</span>
              <span>👁️ ${recipe.views || 0} lượt xem</span>
            </div>

            <div class="detail-specs">
              <div class="spec-box">
                <div class="spec-val">⏱️ ${recipe.cookTime} phút</div>
                <div class="spec-lbl">Thời gian nấu</div>
              </div>
              <div class="spec-box">
                <div class="spec-val">🍽️ ${recipe.servings} người</div>
                <div class="spec-lbl">Khẩu phần</div>
              </div>
              <div class="spec-box">
                <div class="spec-val">${Utils.escapeHtml(recipe.difficulty)}</div>
                <div class="spec-lbl">Độ khó</div>
              </div>
            </div>

            <div style="display:flex; align-items:center; gap:14px; flex-wrap:wrap;">
              <button class="btn ${favored ? "btn-danger" : "btn-primary"}" id="detail-fav-btn">
                ${favored ? "❤️ Đã yêu thích" : "🤍 Lưu vào yêu thích"} (${recipe.likesCount || 0})
              </button>
              <div>
                ${Utils.renderStars(ratingStats.avg)}
                <strong>${ratingStats.count > 0 ? `${ratingStats.avg}/5` : "Chưa có đánh giá"}</strong>
                <span style="color: var(--text-secondary); font-size:0.86rem;">(${ratingStats.count} nhận xét)</span>
              </div>
            </div>
          </div>
        </div>

        <div class="detail-content">
          <aside class="ingredients-box">
            <h3>🧺 Nguyên liệu cần chuẩn bị</h3>
            <ul class="ingredient-list">
              ${(recipe.ingredients || [])
                .map(
                  (ing, idx) => `
                  <li>
                    <input type="checkbox" id="ing-${idx}" />
                    <label for="ing-${idx}">${Utils.escapeHtml(ing)}</label>
                  </li>
                `
                )
                .join("")}
            </ul>
          </aside>

          <section class="steps-box">
            <h3>👩‍🍳 Các bước thực hiện</h3>
            <div class="step-list">
              ${(recipe.steps || [])
                .map(
                  (step, idx) => `
                  <div class="step-item">
                    <div class="step-num">${idx + 1}</div>
                    <div>${Utils.escapeHtml(step)}</div>
                  </div>
                `
                )
                .join("")}
            </div>
          </section>
        </div>

        <!-- Bình luận & Đánh giá -->
        <section class="comments-section">
          <h3>💬 Bình luận &amp; Đánh giá (${comments.length})</h3>

          <form class="comment-form" id="comment-form">
            <div style="margin-bottom: 8px; font-weight: 700;">Chấm điểm món ăn:</div>
            <div class="star-picker" id="star-picker">
              ${[1, 2, 3, 4, 5]
                .map(
                  (n) =>
                    `<button type="button" class="${n <= state.selectedRating ? "active" : ""}" data-star="${n}">★</button>`
                )
                .join("")}
            </div>
            <div class="form-group">
              <textarea
                id="comment-content"
                class="form-control"
                rows="3"
                placeholder="${currentUser ? "Chia sẻ cảm nhận của bạn về công thức này..." : "Đăng nhập để viết bình luận và đánh giá..."}"
                required
              ></textarea>
            </div>
            <button type="submit" class="btn btn-primary btn-sm">Gửi đánh giá</button>
          </form>

          <div class="comment-list">
            ${
              comments.length > 0
                ? comments
                    .map(
                      (c) => `
                      <div class="comment-item">
                        <img
                          class="comment-avatar"
                          src="${Utils.escapeHtml(c.userAvatar || Utils.FALLBACK_AVATAR)}"
                          alt="${Utils.escapeHtml(c.userName)}"
                          onerror="this.onerror=null;this.src='${Utils.FALLBACK_AVATAR}'"
                        />
                        <div style="flex:1;">
                          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                            <strong>${Utils.escapeHtml(c.userName)}</strong>
                            <span style="font-size:0.8rem; color: var(--text-muted);">${Utils.formatDate(c.createdAt)}</span>
                          </div>
                          <div style="margin: 2px 0 6px;">${Utils.renderStars(c.rating)}</div>
                          <p style="font-size:0.93rem;">${Utils.escapeHtml(c.content)}</p>
                        </div>
                      </div>
                    `
                    )
                    .join("")
                : `<p style="color: var(--text-secondary);">Chưa có bình luận nào. Hãy là người đầu tiên đánh giá món này!</p>`
            }
          </div>
        </section>
      </article>
    `;

    document.getElementById("back-home-btn").addEventListener("click", () => navigateTo("home"));
    document.getElementById("detail-fav-btn").addEventListener("click", () => handleToggleFavorite(recipe.id));

    // Chọn sao đánh giá
    document.querySelectorAll("#star-picker button").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedRating = Number(btn.getAttribute("data-star"));
        document.querySelectorAll("#star-picker button").forEach((b) => {
          b.classList.toggle("active", Number(b.getAttribute("data-star")) <= state.selectedRating);
        });
      });
    });

    // Gửi bình luận
    document.getElementById("comment-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const user = Store.getCurrentUser();
      if (!user) {
        Utils.showToast("Vui lòng đăng nhập để gửi bình luận.", "warning");
        openAuthModal("login");
        return;
      }
      const content = document.getElementById("comment-content").value;
      if (!content.trim()) return;

      const res = await Store.addComment({
        recipeId: recipe.id,
        user,
        rating: state.selectedRating,
        content
      });
      if (res.ok) {
        Utils.showToast("Cảm ơn bạn đã đánh giá món ăn!", "success");
        renderDetail(recipe.id);
      }
    });
  }

  // ==================== 3. SAVED RECIPES ====================
  // Render trang "Danh sách đã lưu" lọc các món nằm trong mảng user.favorites
  function renderSavedRecipes() {
    const user = Store.getCurrentUser();
    const favIds = new Set(user.favorites || []);
    const savedList = Store.getApprovedRecipes().filter((r) => favIds.has(r.id));

    mainEl.innerHTML = `
      <section class="section-block" style="margin-top: 28px;">
        <div class="section-header">
          <div>
            <h2 class="section-title">❤️ Danh sách công thức đã lưu (${savedList.length})</h2>
            <p class="section-subtitle">Những món ăn bạn đã đánh dấu yêu thích để nấu sau</p>
          </div>
          <button class="btn btn-outline btn-sm" id="saved-back-btn">Khám phá thêm</button>
        </div>

        ${
          savedList.length > 0
            ? `<div class="recipe-grid">${savedList.map(renderRecipeCard).join("")}</div>`
            : `<div class="empty-state">
                 <div class="empty-icon">💔</div>
                 <h3>Bạn chưa lưu công thức nào</h3>
                 <p style="color: var(--text-secondary); margin: 8px 0 16px;">Hãy nhấn vào biểu tượng trái tim trên các món ăn bạn thích nhé!</p>
                 <button class="btn btn-primary" id="saved-explore-btn">Khám phá ngay</button>
               </div>`
        }
      </section>
    `;

    document.getElementById("saved-back-btn")?.addEventListener("click", () => navigateTo("home"));
    document.getElementById("saved-explore-btn")?.addEventListener("click", () => navigateTo("home"));
    bindRecipeCardEvents();
  }

  // ==================== 4. CREATE / EDIT RECIPE ====================
  // Render form tạo mới hoặc chỉnh sửa công thức (dùng chung 1 form dựa theo state.editingRecipeId)
  function renderRecipeForm() {
    const categories = Store.getCategories();
    const editing = state.editingRecipeId ? Store.getRecipeById(state.editingRecipeId) : null;
    const previewImg = state.uploadedImageData || (editing ? editing.image : "");

    mainEl.innerHTML = `
      <section class="panel-card">
        <div class="section-header">
          <div>
            <h2 class="section-title">${editing ? "✏️ Chỉnh sửa công thức" : "✍️ Đăng công thức mới"}</h2>
            <p class="section-subtitle">
              ${
                editing
                  ? "Cập nhật thông tin công thức của bạn"
                  : "Công thức sau khi gửi sẽ được Quản trị viên duyệt trước khi hiển thị công khai"
              }
            </p>
          </div>
          <button class="btn btn-outline btn-sm" id="cancel-create-btn">Hủy</button>
        </div>

        <form id="recipe-form">
          <div class="form-grid">
            <div>
              <div class="form-group">
                <label for="rec-title">Tên món ăn *</label>
                <input type="text" id="rec-title" class="form-control" required
                  placeholder="Ví dụ: Bún chả Hà Nội"
                  value="${editing ? Utils.escapeHtml(editing.title) : ""}" />
              </div>

              <div class="form-grid">
                <div class="form-group">
                  <label for="rec-category">Danh mục *</label>
                  <select id="rec-category" class="form-control" required>
                    ${categories
                      .map(
                        (c) =>
                          `<option value="${c.id}" ${editing && editing.categoryId === c.id ? "selected" : ""}>${c.icon} ${Utils.escapeHtml(c.name)}</option>`
                      )
                      .join("")}
                  </select>
                </div>

                <div class="form-group">
                  <label for="rec-difficulty">Độ khó *</label>
                  <select id="rec-difficulty" class="form-control" required>
                    ${["Dễ", "Trung bình", "Khó"]
                      .map(
                        (d) =>
                          `<option value="${d}" ${editing && editing.difficulty === d ? "selected" : ""}>${d}</option>`
                      )
                      .join("")}
                  </select>
                </div>
              </div>

              <div class="form-grid">
                <div class="form-group">
                  <label for="rec-time">Thời gian nấu (phút) *</label>
                  <input type="number" id="rec-time" class="form-control" min="1" max="600" required
                    value="${editing ? editing.cookTime : 25}" />
                </div>

                <div class="form-group">
                  <label for="rec-servings">Khẩu phần (người) *</label>
                  <input type="number" id="rec-servings" class="form-control" min="1" max="50" required
                    value="${editing ? editing.servings : 2}" />
                </div>
              </div>

              <div class="form-group">
                <label for="rec-desc">Mô tả ngắn *</label>
                <textarea id="rec-desc" class="form-control" rows="3" required
                  placeholder="Giới thiệu hương vị đặc trưng của món ăn...">${editing ? Utils.escapeHtml(editing.description) : ""}</textarea>
              </div>
            </div>

            <div>
              <div class="form-group">
                <label for="rec-image-url">Link hình ảnh món ăn (URL)</label>
                <input type="url" id="rec-image-url" class="form-control"
                  placeholder="https://images.unsplash.com/..."
                  value="${editing && !editing.image.startsWith("data:") ? Utils.escapeHtml(editing.image) : ""}" />
              </div>

              <div class="form-group">
                <label for="rec-image-file">Hoặc tải ảnh từ máy tính (Preview trực tiếp)</label>
                <input type="file" id="rec-image-file" class="form-control" accept="image/*" />
              </div>

              <div class="image-preview-box" id="rec-image-preview">
                ${
                  previewImg
                    ? `<img src="${Utils.escapeHtml(previewImg)}" alt="Preview" />`
                    : `<span style="color: var(--text-secondary);">🖼️ Ảnh xem trước sẽ hiển thị tại đây</span>`
                }
              </div>
            </div>
          </div>

          <div class="form-grid" style="margin-top: 10px;">
            <div class="form-group">
              <label for="rec-ingredients">Danh sách nguyên liệu (mỗi dòng 1 nguyên liệu) *</label>
              <textarea id="rec-ingredients" class="form-control" rows="6" required
                placeholder="300g thịt ba chỉ&#10;200g bún tươi&#10;2 thìa nước mắm...">${editing ? Utils.escapeHtml((editing.ingredients || []).join("\n")) : ""}</textarea>
            </div>

            <div class="form-group">
              <label for="rec-steps">Các bước chế biến (mỗi dòng 1 bước) *</label>
              <textarea id="rec-steps" class="form-control" rows="6" required
                placeholder="Bước 1: Sơ chế và ướp thịt...&#10;Bước 2: Nướng thịt trên bếp than...">${editing ? Utils.escapeHtml((editing.steps || []).join("\n")) : ""}</textarea>
            </div>
          </div>

          <div style="display:flex; justify-content:flex-end; gap:12px; margin-top: 16px;">
            <button type="submit" class="btn btn-primary">
              ${editing ? "💾 Lưu thay đổi" : "🚀 Gửi công thức"}
            </button>
          </div>
        </form>
      </section>
    `;

    document.getElementById("cancel-create-btn").addEventListener("click", () => {
      navigateTo(editing ? "my-recipes" : "home");
    });

    const previewBox = document.getElementById("rec-image-preview");
    const urlInput = document.getElementById("rec-image-url");
    const fileInput = document.getElementById("rec-image-file");

    urlInput.addEventListener("input", () => {
      const val = urlInput.value.trim();
      if (val) {
        state.uploadedImageData = "";
        previewBox.innerHTML = `<img src="${Utils.escapeHtml(val)}" alt="Preview" onerror="this.onerror=null;this.src='${Utils.FALLBACK_IMAGE}'" />`;
      }
    });

    // Đọc file ảnh từ máy bằng FileReader (Base64) để xem trước và lưu trực tiếp vào DB
    fileInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        state.uploadedImageData = ev.target.result;
        previewBox.innerHTML = `<img src="${state.uploadedImageData}" alt="Preview" />`;
      };
      reader.readAsDataURL(file);
    });

    document.getElementById("recipe-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const user = Store.getCurrentUser();
      const ingredients = document
        .getElementById("rec-ingredients")
        .value.split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      const steps = document
        .getElementById("rec-steps")
        .value.split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

      const finalImage =
        state.uploadedImageData ||
        urlInput.value.trim() ||
        (editing ? editing.image : Utils.FALLBACK_IMAGE);

      const res = await Store.saveRecipe(
        {
          id: editing ? editing.id : null,
          title: document.getElementById("rec-title").value,
          categoryId: document.getElementById("rec-category").value,
          difficulty: document.getElementById("rec-difficulty").value,
          cookTime: document.getElementById("rec-time").value,
          servings: document.getElementById("rec-servings").value,
          description: document.getElementById("rec-desc").value,
          image: finalImage,
          ingredients,
          steps
        },
        user
      );

      if (!res.ok) {
        Utils.showToast(res.message, "error");
        return;
      }

      Utils.showToast(
        editing
          ? "Đã cập nhật công thức thành công!"
          : user.role === "admin"
            ? "Đã đăng công thức lên trang chủ!"
            : "Đã gửi công thức! Vui lòng chờ Admin duyệt.",
        "success"
      );
      navigateTo("my-recipes");
    });
  }

  // ==================== 5. MY RECIPES ====================
  // Render danh sách công thức do chính người dùng hiện tại đăng (kèm trạng thái Chờ duyệt / Đã duyệt / Từ chối)
  function renderMyRecipes() {
    const user = Store.getCurrentUser();
    const myRecipes = Store.getRecipes().filter((r) => r.authorId === user.id);

    mainEl.innerHTML = `
      <section class="section-block" style="margin-top: 28px;">
        <div class="section-header">
          <div>
            <h2 class="section-title">📖 Công thức của tôi (${myRecipes.length})</h2>
            <p class="section-subtitle">Quản lý, chỉnh sửa hoặc xóa các món ăn bạn đã chia sẻ</p>
          </div>
          <button class="btn btn-primary btn-sm" id="my-rec-create-btn">+ Đăng món mới</button>
        </div>

        ${
          myRecipes.length > 0
            ? `<div class="recipe-grid">
                ${myRecipes
                  .map((r) => {
                    const st = Utils.getStatusLabel(r.status);
                    return `
                      <article class="recipe-card">
                        <div class="recipe-thumb js-view-my" data-id="${r.id}">
                          <img src="${Utils.escapeHtml(r.image || Utils.FALLBACK_IMAGE)}" alt="${Utils.escapeHtml(r.title)}"
                            onerror="this.onerror=null;this.src='${Utils.FALLBACK_IMAGE}'" />
                          <span class="card-cat-badge ${st.cls}">${st.text}</span>
                        </div>
                        <div class="recipe-body">
                          <h3 class="recipe-title js-view-my" data-id="${r.id}">${Utils.escapeHtml(r.title)}</h3>
                          <p class="recipe-desc">${Utils.escapeHtml(r.description)}</p>
                          <div class="recipe-meta">
                            <span>⏱️ ${r.cookTime} phút</span>
                            <div style="display:flex; gap:6px;">
                              <button class="btn btn-outline btn-sm js-edit-my" data-id="${r.id}">✏️ Sửa</button>
                              <button class="btn btn-danger btn-sm js-del-my" data-id="${r.id}">🗑️ Xóa</button>
                            </div>
                          </div>
                        </div>
                      </article>
                    `;
                  })
                  .join("")}
               </div>`
            : `<div class="empty-state">
                 <div class="empty-icon">📝</div>
                 <h3>Bạn chưa đăng công thức nào</h3>
                 <p style="color: var(--text-secondary); margin: 8px 0 16px;">Hãy chia sẻ món ăn tủ của bạn với mọi người ngay hôm nay!</p>
                 <button class="btn btn-primary" id="empty-create-btn">Đăng công thức đầu tiên</button>
               </div>`
        }
      </section>
    `;

    document.getElementById("my-rec-create-btn")?.addEventListener("click", () => navigateTo("create"));
    document.getElementById("empty-create-btn")?.addEventListener("click", () => navigateTo("create"));

    document.querySelectorAll(".js-view-my").forEach((el) => {
      el.addEventListener("click", () => navigateTo("detail", { recipeId: el.getAttribute("data-id") }));
    });
    document.querySelectorAll(".js-edit-my").forEach((btn) => {
      btn.addEventListener("click", () => navigateTo("create", { recipeId: btn.getAttribute("data-id") }));
    });
    document.querySelectorAll(".js-del-my").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (!confirm("Bạn có chắc muốn xóa công thức này không?")) return;
        const res = await Store.deleteRecipe(btn.getAttribute("data-id"), user);
        if (res.ok) {
          Utils.showToast("Đã xóa công thức.", "info");
          syncNavbarAuth();
          renderMyRecipes();
        }
      });
    });
  }

  // ==================== 6. PROFILE ====================
  // Render trang cá nhân cho phép cập nhật tên, avatar, giới thiệu và đổi mật khẩu
  function renderProfile() {
    const user = Store.getCurrentUser();

    mainEl.innerHTML = `
      <section class="panel-card" style="max-width: 720px; margin: 28px auto 48px;">
        <div class="section-header">
          <div>
            <h2 class="section-title">👤 Trang cá nhân</h2>
            <p class="section-subtitle">Cập nhật thông tin tài khoản của bạn</p>
          </div>
          <span class="badge ${user.role === "admin" ? "badge-hard" : "badge-easy"}">
            ${user.role === "admin" ? "🛡️ Quản trị viên" : "🍳 Thành viên"}
          </span>
        </div>

        <div style="display:flex; align-items:center; gap:18px; margin-bottom:24px;">
          <img
            src="${Utils.escapeHtml(user.avatar || Utils.FALLBACK_AVATAR)}"
            alt="${Utils.escapeHtml(user.name)}"
            style="width:76px; height:76px; border-radius:50%; object-fit:cover; border: 3px solid var(--peach-main);"
            onerror="this.onerror=null;this.src='${Utils.FALLBACK_AVATAR}'"
          />
          <div>
            <h3 style="font-weight:800;">${Utils.escapeHtml(user.name)}</h3>
            <p style="color: var(--text-secondary); font-size:0.9rem;">${Utils.escapeHtml(user.email)}</p>
          </div>
        </div>

        <form id="profile-form">
          <div class="form-group">
            <label for="prof-name">Họ và tên</label>
            <input type="text" id="prof-name" class="form-control" value="${Utils.escapeHtml(user.name)}" required />
          </div>

          <div class="form-group">
            <label for="prof-avatar">Link ảnh đại diện (Avatar URL)</label>
            <input type="url" id="prof-avatar" class="form-control" value="${Utils.escapeHtml(user.avatar || "")}" />
          </div>

          <div class="form-group">
            <label for="prof-bio">Giới thiệu bản thân</label>
            <textarea id="prof-bio" class="form-control" rows="3">${Utils.escapeHtml(user.bio || "")}</textarea>
          </div>

          <div class="form-group">
            <label for="prof-password">Đổi mật khẩu mới (để trống nếu không đổi)</label>
            <input type="password" id="prof-password" class="form-control" minlength="6" placeholder="••••••" />
          </div>

          <button type="submit" class="btn btn-primary">💾 Lưu thông tin cá nhân</button>
        </form>
      </section>
    `;

    document.getElementById("profile-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const res = await Store.updateProfile(user.id, {
        name: document.getElementById("prof-name").value,
        avatar: document.getElementById("prof-avatar").value,
        bio: document.getElementById("prof-bio").value,
        password: document.getElementById("prof-password").value
      });
      if (res.ok) {
        Utils.showToast("Đã cập nhật hồ sơ cá nhân!", "success");
        syncNavbarAuth();
        renderProfile();
      } else {
        Utils.showToast(res.message, "error");
      }
    });
  }

  // Khởi chạy ứng dụng
  init();
})();
