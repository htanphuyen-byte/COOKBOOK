/**
 * js/store.js
 * Tầng quản lý dữ liệu (Data Access Layer) kết nối REST API tới SQLite Database (cookbook.db).
 * Chỉ lưu ID phiên đăng nhập hiện tại trong localStorage; toàn bộ dữ liệu nằm trong SQLite.
 */

// Dùng IIFE để đóng gói biến nội bộ (cache, SESSION_KEY), tránh xung đột phạm vi toàn cục
window.CookBookStore = (function () {
  const SESSION_KEY = "cookbook_current_user_id_v1";

  // Bản sao dữ liệu trong RAM để các hàm get* đọc đồng bộ cực nhanh sau khi init()
  let cache = {
    users: [],
    categories: [],
    recipes: [],
    comments: []
  };

  // Hàm gọi REST API dùng chung (tự gắn header JSON và parse response)
  async function apiRequest(url, options = {}) {
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json" },
      ...options
    });
    return res.json();
  }

  // Tải lại toàn bộ dữ liệu mới nhất từ SQLite; fallback sang Mock Data nếu mở file tĩnh
  async function refresh() {
    try {
      const data = await apiRequest("/api/bootstrap");
      cache.users = data.users || [];
      cache.categories = data.categories || [];
      cache.recipes = data.recipes || [];
      cache.comments = data.comments || [];
    } catch (err) {
      console.warn("Không kết nối được backend API, dùng dữ liệu mẫu tạm thời:", err);
      const mock = window.CookBookData;
      cache.users = mock.users || [];
      cache.categories = mock.categories || [];
      cache.recipes = mock.recipes || [];
      cache.comments = mock.comments || [];
    }
  }

  async function init() {
    await refresh();
  }

  // ==================== AUTH & USERS ====================
  function getUsers() {
    return cache.users;
  }

  function getUserById(id) {
    return cache.users.find((u) => u.id === id) || null;
  }

  function getCurrentUser() {
    const userId = localStorage.getItem(SESSION_KEY);
    if (!userId) return null;
    const user = getUserById(userId);
    // Tự động đăng xuất nếu tài khoản vừa bị Admin khóa
    if (!user || user.status === "locked") {
      logout();
      return null;
    }
    return user;
  }

  // Gửi thông tin đăng nhập lên server; nếu hợp lệ thì lưu ID phiên vào localStorage và đồng bộ cache
  async function login(identifier, password) {
    const res = await apiRequest("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ identifier, password })
    });
    if (res.ok && res.user) {
      localStorage.setItem(SESSION_KEY, res.user.id);
      await refresh();
    }
    return res;
  }

  // Đăng ký tài khoản mới vào SQLite rồi tự động đăng nhập luôn
  async function register({ name, email, password }) {
    const res = await apiRequest("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password })
    });
    if (res.ok && res.user) {
      localStorage.setItem(SESSION_KEY, res.user.id);
      await refresh();
    }
    return res;
  }

  // Xóa ID phiên khỏi localStorage để đăng xuất
  function logout() {
    localStorage.removeItem(SESSION_KEY);
  }

  // Cập nhật hồ sơ người dùng (PUT) và làm mới cache để đồng bộ tên tác giả mới
  async function updateProfile(userId, updates) {
    const res = await apiRequest(`/api/users/${encodeURIComponent(userId)}/profile`, {
      method: "PUT",
      body: JSON.stringify(updates)
    });
    if (res.ok) await refresh();
    return res;
  }

  async function toggleUserStatus(userId) {
    const res = await apiRequest(`/api/users/${encodeURIComponent(userId)}/toggle-status`, {
      method: "POST",
      body: JSON.stringify({})
    });
    if (res.ok) await refresh();
    return res;
  }

  // ==================== CATEGORIES ====================
  function getCategories() {
    return cache.categories;
  }

  function getCategoryById(id) {
    return cache.categories.find((c) => c.id === id) || null;
  }

  // Lưu danh mục (có id -> sửa, không có id -> thêm mới)
  async function saveCategory({ id, name, icon, description }) {
    const res = await apiRequest("/api/categories", {
      method: "POST",
      body: JSON.stringify({ id, name, icon, description })
    });
    if (res.ok) await refresh();
    return res;
  }

  async function deleteCategory(id) {
    const res = await apiRequest(`/api/categories/${encodeURIComponent(id)}`, {
      method: "DELETE"
    });
    if (res.ok) await refresh();
    return res;
  }

  // ==================== RECIPES ====================
  function getRecipes() {
    return cache.recipes;
  }

  // Chỉ lấy các món đã được Admin duyệt ("approved") để hiển thị ra trang chủ
  function getApprovedRecipes() {
    return cache.recipes.filter((r) => r.status === "approved");
  }

  function getRecipeById(id) {
    return cache.recipes.find((r) => r.id === id) || null;
  }

  // Tăng lượt xem ngay trên RAM (optimistic update) rồi gửi API cộng dồn vào SQLite
  async function incrementRecipeViews(id) {
    const target = getRecipeById(id);
    if (target) target.views = (target.views || 0) + 1;
    try {
      await apiRequest(`/api/recipes/${encodeURIComponent(id)}/view`, {
        method: "POST",
        body: JSON.stringify({})
      });
    } catch (_) {
      // Bỏ qua lỗi đếm view
    }
  }

  // Gửi công thức mới hoặc cập nhật công thức cũ; kèm userId để server kiểm tra quyền
  async function saveRecipe(recipePayload, currentUser) {
    const res = await apiRequest("/api/recipes", {
      method: "POST",
      body: JSON.stringify({
        ...recipePayload,
        userId: currentUser.id
      })
    });
    if (res.ok) await refresh();
    return res;
  }

  async function deleteRecipe(id) {
    const res = await apiRequest(`/api/recipes/${encodeURIComponent(id)}`, {
      method: "DELETE"
    });
    if (res.ok) await refresh();
    return res;
  }

  async function updateRecipeStatus(id, status) {
    const res = await apiRequest(`/api/recipes/${encodeURIComponent(id)}/status`, {
      method: "POST",
      body: JSON.stringify({ status })
    });
    if (res.ok) await refresh();
    return res;
  }

  // ==================== FAVORITES ====================
  // Thả tim / bỏ tim món ăn trên SQLite và cập nhật lại số lượt thích
  async function toggleFavorite(userId, recipeId) {
    const res = await apiRequest("/api/favorites/toggle", {
      method: "POST",
      body: JSON.stringify({ userId, recipeId })
    });
    if (res.ok) await refresh();
    return res;
  }

  function isFavorited(user, recipeId) {
    if (!user) return false;
    return (user.favorites || []).includes(recipeId);
  }

  // ==================== COMMENTS & RATINGS ====================
  function getComments() {
    return cache.comments;
  }

  function getCommentsByRecipe(recipeId) {
    return cache.comments
      .filter((c) => c.recipeId === recipeId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  // Tính điểm sao trung bình (làm tròn 1 chữ số thập phân) và tổng số lượt đánh giá của 1 món
  function getRecipeRatingStats(recipeId) {
    const list = getCommentsByRecipe(recipeId);
    if (list.length === 0) return { avg: 0, count: 0 };
    const total = list.reduce((sum, item) => sum + Number(item.rating || 0), 0);
    return {
      avg: Number((total / list.length).toFixed(1)),
      count: list.length
    };
  }

  async function addComment({ recipeId, user, rating, content }) {
    if (!user) return { ok: false, message: "Bạn cần đăng nhập để bình luận." };
    const res = await apiRequest("/api/comments", {
      method: "POST",
      body: JSON.stringify({
        recipeId,
        userId: user.id,
        rating,
        content
      })
    });
    if (res.ok) await refresh();
    return res;
  }

  async function deleteComment(commentId) {
    const res = await apiRequest(`/api/comments/${encodeURIComponent(commentId)}`, {
      method: "DELETE"
    });
    if (res.ok) await refresh();
    return res;
  }

  // ==================== ADMIN STATS & RESET ====================
  // Tổng hợp số liệu thống kê cho 4 thẻ Overview trên trang Admin
  function getDashboardStats() {
    const users = cache.users;
    const recipes = cache.recipes;
    const comments = cache.comments;
    const totalFavorites = recipes.reduce((sum, r) => sum + (r.likesCount || 0), 0);

    return {
      totalUsers: users.length,
      activeUsers: users.filter((u) => u.status === "active").length,
      totalRecipes: recipes.length,
      approvedRecipes: recipes.filter((r) => r.status === "approved").length,
      pendingRecipes: recipes.filter((r) => r.status === "pending").length,
      totalFavorites,
      totalComments: comments.length
    };
  }

  async function resetDemoData() {
    logout();
    const res = await apiRequest("/api/reset", {
      method: "POST",
      body: JSON.stringify({})
    });
    if (res.ok) await refresh();
    return res;
  }

  return {
    init,
    refresh,
    getUsers,
    getUserById,
    getCurrentUser,
    login,
    register,
    logout,
    updateProfile,
    toggleUserStatus,
    getCategories,
    getCategoryById,
    saveCategory,
    deleteCategory,
    getRecipes,
    getApprovedRecipes,
    getRecipeById,
    incrementRecipeViews,
    saveRecipe,
    deleteRecipe,
    updateRecipeStatus,
    toggleFavorite,
    isFavorited,
    getComments,
    getCommentsByRecipe,
    getRecipeRatingStats,
    addComment,
    deleteComment,
    getDashboardStats,
    resetDemoData
  };
})();
