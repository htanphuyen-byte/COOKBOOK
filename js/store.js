/**
 * js/store.js
 * Tầng quản lý dữ liệu (Data Access Layer) sử dụng LocalStorage.
 * Tách biệt hoàn toàn logic lưu trữ khỏi giao diện để dễ dàng nâng cấp lên REST API / Database sau này.
 */

window.CookBookStore = (function () {
  const STORAGE_KEYS = {
    USERS: "cookbook_users_v1",
    CATEGORIES: "cookbook_categories_v1",
    RECIPES: "cookbook_recipes_v1",
    COMMENTS: "cookbook_comments_v1",
    CURRENT_USER_ID: "cookbook_current_user_id_v1"
  };

  // --- Khởi tạo dữ liệu từ Mock Data nếu LocalStorage chưa có ---
  function init() {
    const mock = window.CookBookData;
    if (!localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
      save(STORAGE_KEYS.CATEGORIES, mock.categories);
    }
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
      save(STORAGE_KEYS.USERS, mock.users);
    }
    if (!localStorage.getItem(STORAGE_KEYS.RECIPES)) {
      save(STORAGE_KEYS.RECIPES, mock.recipes);
    }
    if (!localStorage.getItem(STORAGE_KEYS.COMMENTS)) {
      save(STORAGE_KEYS.COMMENTS, mock.comments);
    }
  }

  function load(key, fallback = []) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      console.error("Lỗi đọc LocalStorage:", err);
      return fallback;
    }
  }

  function save(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (err) {
      console.error("Lỗi ghi LocalStorage:", err);
    }
  }

  function generateId(prefix) {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  }

  // Khởi tạo ngay khi script được nạp
  init();

  // ==================== AUTH & USERS ====================
  function getUsers() {
    return load(STORAGE_KEYS.USERS, []);
  }

  function getUserById(id) {
    return getUsers().find((u) => u.id === id) || null;
  }

  function getCurrentUser() {
    const userId = localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID);
    if (!userId) return null;
    const user = getUserById(userId);
    // Nếu tài khoản bị khóa trong lúc đang đăng nhập -> tự động đăng xuất
    if (!user || user.status === "locked") {
      logout();
      return null;
    }
    return user;
  }

  function login(email, password) {
    const users = getUsers();
    const user = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );
    if (!user) {
      return { ok: false, message: "Email hoặc mật khẩu không chính xác." };
    }
    if (user.status === "locked") {
      return { ok: false, message: "Tài khoản của bạn đã bị khóa bởi Quản trị viên." };
    }
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, user.id);
    return { ok: true, user };
  }

  function register({ name, email, password }) {
    const users = getUsers();
    const exists = users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (exists) {
      return { ok: false, message: "Email này đã được sử dụng." };
    }
    const newUser = {
      id: generateId("user"),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role: "user",
      status: "active",
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name.trim())}&background=FFB5A7&color=3D405B&bold=true`,
      bio: "Thành viên mới của cộng đồng CookBook.",
      favorites: [],
      createdAt: new Date().toISOString()
    };
    users.push(newUser);
    save(STORAGE_KEYS.USERS, users);
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, newUser.id);
    return { ok: true, user: newUser };
  }

  function logout() {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER_ID);
  }

  function updateProfile(userId, updates) {
    const users = getUsers();
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) return { ok: false, message: "Không tìm thấy người dùng." };

    users[idx] = {
      ...users[idx],
      name: updates.name !== undefined ? updates.name.trim() : users[idx].name,
      bio: updates.bio !== undefined ? updates.bio.trim() : users[idx].bio,
      avatar: updates.avatar !== undefined && updates.avatar.trim() ? updates.avatar.trim() : users[idx].avatar,
      password: updates.password ? updates.password : users[idx].password
    };
    save(STORAGE_KEYS.USERS, users);

    // Đồng bộ tên tác giả trong công thức & bình luận nếu đổi tên
    if (updates.name) {
      const recipes = getRecipes().map((r) =>
        r.authorId === userId ? { ...r, authorName: users[idx].name } : r
      );
      save(STORAGE_KEYS.RECIPES, recipes);

      const comments = getComments().map((c) =>
        c.userId === userId
          ? { ...c, userName: users[idx].name, userAvatar: users[idx].avatar }
          : c
      );
      save(STORAGE_KEYS.COMMENTS, comments);
    }

    return { ok: true, user: users[idx] };
  }

  function toggleUserStatus(userId) {
    const users = getUsers();
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) return { ok: false, message: "Không tìm thấy tài khoản." };
    if (users[idx].role === "admin") {
      return { ok: false, message: "Không thể khóa tài khoản Quản trị viên." };
    }
    users[idx].status = users[idx].status === "active" ? "locked" : "active";
    save(STORAGE_KEYS.USERS, users);
    return { ok: true, user: users[idx] };
  }

  // ==================== CATEGORIES ====================
  function getCategories() {
    return load(STORAGE_KEYS.CATEGORIES, []);
  }

  function getCategoryById(id) {
    return getCategories().find((c) => c.id === id) || null;
  }

  function saveCategory({ id, name, icon, description }) {
    const categories = getCategories();
    if (id) {
      const idx = categories.findIndex((c) => c.id === id);
      if (idx === -1) return { ok: false, message: "Không tìm thấy danh mục." };
      categories[idx] = { ...categories[idx], name: name.trim(), icon: icon.trim() || "🍽️", description: description.trim() };
    } else {
      categories.push({
        id: generateId("cat"),
        name: name.trim(),
        icon: icon.trim() || "🍽️",
        description: description.trim()
      });
    }
    save(STORAGE_KEYS.CATEGORIES, categories);
    return { ok: true };
  }

  function deleteCategory(id) {
    const recipes = getRecipes();
    const used = recipes.some((r) => r.categoryId === id);
    if (used) {
      return { ok: false, message: "Danh mục này đang có công thức sử dụng. Hãy chuyển hoặc xóa công thức trước." };
    }
    const filtered = getCategories().filter((c) => c.id !== id);
    save(STORAGE_KEYS.CATEGORIES, filtered);
    return { ok: true };
  }

  // ==================== RECIPES ====================
  function getRecipes() {
    return load(STORAGE_KEYS.RECIPES, []);
  }

  function getApprovedRecipes() {
    return getRecipes().filter((r) => r.status === "approved");
  }

  function getRecipeById(id) {
    return getRecipes().find((r) => r.id === id) || null;
  }

  function incrementRecipeViews(id) {
    const recipes = getRecipes();
    const idx = recipes.findIndex((r) => r.id === id);
    if (idx !== -1) {
      recipes[idx].views = (recipes[idx].views || 0) + 1;
      save(STORAGE_KEYS.RECIPES, recipes);
    }
  }

  function saveRecipe(recipePayload, currentUser) {
    const recipes = getRecipes();
    if (recipePayload.id) {
      const idx = recipes.findIndex((r) => r.id === recipePayload.id);
      if (idx === -1) return { ok: false, message: "Không tìm thấy công thức." };
      const existing = recipes[idx];
      // Chỉ tác giả hoặc admin mới được sửa
      if (currentUser.role !== "admin" && existing.authorId !== currentUser.id) {
        return { ok: false, message: "Bạn không có quyền chỉnh sửa công thức này." };
      }
      recipes[idx] = {
        ...existing,
        title: recipePayload.title.trim(),
        categoryId: recipePayload.categoryId,
        cookTime: Number(recipePayload.cookTime),
        servings: Number(recipePayload.servings),
        difficulty: recipePayload.difficulty,
        image: recipePayload.image,
        description: recipePayload.description.trim(),
        ingredients: recipePayload.ingredients,
        steps: recipePayload.steps,
        featured: recipePayload.featured !== undefined ? Boolean(recipePayload.featured) : existing.featured,
        // Nếu user sửa bài đã bị từ chối thì đưa lại trạng thái chờ duyệt
        status:
          currentUser.role === "admin"
            ? recipePayload.status || existing.status
            : existing.status === "rejected"
              ? "pending"
              : existing.status
      };
      save(STORAGE_KEYS.RECIPES, recipes);
      return { ok: true, recipe: recipes[idx] };
    } else {
      const newRecipe = {
        id: generateId("rec"),
        title: recipePayload.title.trim(),
        categoryId: recipePayload.categoryId,
        cookTime: Number(recipePayload.cookTime),
        servings: Number(recipePayload.servings),
        difficulty: recipePayload.difficulty,
        image: recipePayload.image,
        description: recipePayload.description.trim(),
        ingredients: recipePayload.ingredients,
        steps: recipePayload.steps,
        authorId: currentUser.id,
        authorName: currentUser.name,
        status: currentUser.role === "admin" ? "approved" : "pending",
        featured: Boolean(recipePayload.featured && currentUser.role === "admin"),
        views: 0,
        likesCount: 0,
        createdAt: new Date().toISOString()
      };
      recipes.unshift(newRecipe);
      save(STORAGE_KEYS.RECIPES, recipes);
      return { ok: true, recipe: newRecipe };
    }
  }

  function deleteRecipe(id, currentUser) {
    const recipes = getRecipes();
    const target = recipes.find((r) => r.id === id);
    if (!target) return { ok: false, message: "Không tìm thấy công thức." };
    if (currentUser.role !== "admin" && target.authorId !== currentUser.id) {
      return { ok: false, message: "Bạn không có quyền xóa công thức này." };
    }
    save(
      STORAGE_KEYS.RECIPES,
      recipes.filter((r) => r.id !== id)
    );
    // Xóa bình luận liên quan
    save(
      STORAGE_KEYS.COMMENTS,
      getComments().filter((c) => c.recipeId !== id)
    );
    // Xóa khỏi danh sách yêu thích của mọi user
    const users = getUsers().map((u) => ({
      ...u,
      favorites: (u.favorites || []).filter((fid) => fid !== id)
    }));
    save(STORAGE_KEYS.USERS, users);
    return { ok: true };
  }

  function updateRecipeStatus(id, status) {
    const recipes = getRecipes();
    const idx = recipes.findIndex((r) => r.id === id);
    if (idx === -1) return { ok: false, message: "Không tìm thấy công thức." };
    recipes[idx].status = status; // 'approved' | 'rejected' | 'pending'
    save(STORAGE_KEYS.RECIPES, recipes);
    return { ok: true, recipe: recipes[idx] };
  }

  // ==================== FAVORITES ====================
  function toggleFavorite(userId, recipeId) {
    const users = getUsers();
    const uIdx = users.findIndex((u) => u.id === userId);
    if (uIdx === -1) return { ok: false, message: "Vui lòng đăng nhập." };

    const favorites = users[uIdx].favorites || [];
    const exists = favorites.includes(recipeId);
    users[uIdx].favorites = exists
      ? favorites.filter((id) => id !== recipeId)
      : [...favorites, recipeId];
    save(STORAGE_KEYS.USERS, users);

    // Cập nhật bộ đếm likesCount trên công thức
    const recipes = getRecipes();
    const rIdx = recipes.findIndex((r) => r.id === recipeId);
    if (rIdx !== -1) {
      const currentLikes = recipes[rIdx].likesCount || 0;
      recipes[rIdx].likesCount = exists ? Math.max(0, currentLikes - 1) : currentLikes + 1;
      save(STORAGE_KEYS.RECIPES, recipes);
    }

    return { ok: true, isFavorited: !exists };
  }

  function isFavorited(user, recipeId) {
    if (!user) return false;
    return (user.favorites || []).includes(recipeId);
  }

  // ==================== COMMENTS & RATINGS ====================
  function getComments() {
    return load(STORAGE_KEYS.COMMENTS, []);
  }

  function getCommentsByRecipe(recipeId) {
    return getComments()
      .filter((c) => c.recipeId === recipeId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  function getRecipeRatingStats(recipeId) {
    const list = getCommentsByRecipe(recipeId);
    if (list.length === 0) return { avg: 0, count: 0 };
    const total = list.reduce((sum, item) => sum + Number(item.rating || 0), 0);
    return {
      avg: Number((total / list.length).toFixed(1)),
      count: list.length
    };
  }

  function addComment({ recipeId, user, rating, content }) {
    if (!user) return { ok: false, message: "Bạn cần đăng nhập để bình luận." };
    const comments = getComments();
    const newComment = {
      id: generateId("cmt"),
      recipeId,
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      rating: Number(rating),
      content: content.trim(),
      createdAt: new Date().toISOString()
    };
    comments.unshift(newComment);
    save(STORAGE_KEYS.COMMENTS, comments);
    return { ok: true, comment: newComment };
  }

  function deleteComment(commentId) {
    const filtered = getComments().filter((c) => c.id !== commentId);
    save(STORAGE_KEYS.COMMENTS, filtered);
    return { ok: true };
  }

  // ==================== ADMIN STATS & RESET ====================
  function getDashboardStats() {
    const users = getUsers();
    const recipes = getRecipes();
    const comments = getComments();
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

  function resetDemoData() {
    localStorage.removeItem(STORAGE_KEYS.CATEGORIES);
    localStorage.removeItem(STORAGE_KEYS.USERS);
    localStorage.removeItem(STORAGE_KEYS.RECIPES);
    localStorage.removeItem(STORAGE_KEYS.COMMENTS);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER_ID);
    init();
  }

  return {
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
