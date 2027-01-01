const API_BASE_URL = "https://jsonplaceholder.typicode.com/posts";

// State lokal untuk menyimpan daftar post hasil fetch dan riwayat pengujian
let postsState = [];
let requestHistory = [];
const testedMethods = {
  GET: false,
  POST: false,
  PUT: false,
  DELETE: false,
};

// Referensi Elemen DOM
const postsGrid = document.getElementById("posts-grid");
const postsCountEl = document.getElementById("posts-count");
const loadingIndicator = document.getElementById("loading-indicator");
const searchInput = document.getElementById("search-posts");
const toastContainer = document.getElementById("toast-container");

// Inspector DOM
const resStatusEl = document.getElementById("res-status");
const resMethodEl = document.getElementById("res-method");
const resUrlEl = document.getElementById("res-url");
const resDurationEl = document.getElementById("res-duration");
const resJsonEl = document.getElementById("res-json");
const historyListEl = document.getElementById("request-history");

// Form DOM
const formGet = document.getElementById("form-get");
const formPost = document.getElementById("form-post");
const formPut = document.getElementById("form-put");
const formDelete = document.getElementById("form-delete");

// ======================================================
// Helper Utilitas & DOM Rendering
// ======================================================

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = String(text ?? "");
  return div.innerHTML;
}

function setLoading(isLoading) {
  loadingIndicator.classList.toggle("hidden", !isLoading);
}

function showToast(message, type = "get") {
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3500);
}

function markMethodTested(method) {
  testedMethods[method] = true;
  const pill = document.getElementById(`check-${method}`);
  if (pill) {
    pill.classList.add("done");
    const stateEl = pill.querySelector(".check-state");
    if (stateEl) stateEl.textContent = "Berhasil ✓";
  }
}

function updateInspector({ method, url, status, statusText, ok, durationMs, data }) {
  resMethodEl.textContent = method;
  resMethodEl.className = `badge badge-${method.toLowerCase()}`;
  resUrlEl.textContent = url;
  resDurationEl.textContent = `${durationMs} ms`;

  resStatusEl.textContent = `${status} ${statusText || (ok ? "OK" : "Error")}`.trim();
  resStatusEl.className = `status-code ${ok ? "ok" : "err"}`;

  resJsonEl.textContent = JSON.stringify(data, null, 2);

  // Tambahkan ke riwayat request
  const shortPath = url.replace("https://jsonplaceholder.typicode.com", "");
  const timeStr = new Date().toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  requestHistory.unshift({
    method,
    path: shortPath,
    status,
    durationMs,
    timeStr,
  });

  if (requestHistory.length > 10) {
    requestHistory.pop();
  }

  renderHistory();
}

function renderHistory() {
  if (requestHistory.length === 0) {
    historyListEl.innerHTML = `<li class="history-empty">Belum ada request tercatat.</li>`;
    return;
  }

  historyListEl.innerHTML = requestHistory
    .map(
      (item) => `
      <li class="history-item">
        <div class="history-left">
          <span class="badge badge-${item.method.toLowerCase()}">${item.method}</span>
          <span class="history-path">${escapeHtml(item.path)}</span>
        </div>
        <span class="history-meta">${item.status} &bull; ${item.durationMs}ms &bull; ${item.timeStr}</span>
      </li>
    `
    )
    .join("");
}

/**
 * Mapping data API ke HTML menggunakan Array.prototype.map() dan DOM
 */
function renderPosts(posts) {
  const keyword = searchInput.value.trim().toLowerCase();
  const filteredPosts = keyword
    ? posts.filter(
        (post) =>
          String(post.title).toLowerCase().includes(keyword) ||
          String(post.body).toLowerCase().includes(keyword) ||
          String(post.id).includes(keyword)
      )
    : posts;

  postsCountEl.textContent = filteredPosts.length;

  if (filteredPosts.length === 0) {
    postsGrid.innerHTML = `
      <div class="empty-state">
        <p>Tidak ada data post yang ditampilkan. Coba jalankan <strong>GET</strong> atau ubah kata kunci pencarian.</p>
      </div>
    `;
    return;
  }

  // Mapping array data post menjadi elemen HTML card
  const cardsHtml = filteredPosts
    .map((post) => {
      const cardClass = post._status === "new"
        ? "post-card is-new"
        : post._status === "updated"
        ? "post-card is-updated"
        : "post-card";

      const statusBadge = post._status === "new"
        ? `<span class="post-status-tag tag-new">Baru (POST)</span>`
        : post._status === "updated"
        ? `<span class="post-status-tag tag-updated">Diperbarui (PUT)</span>`
        : "";

      return `
        <article class="${cardClass}" data-id="${escapeHtml(post.id)}">
          <div class="post-meta">
            <span class="post-id-tag">ID #${escapeHtml(post.id)}</span>
            <div>
              ${statusBadge}
              <span>User #${escapeHtml(post.userId)}</span>
            </div>
          </div>
          <h3 class="post-title">${escapeHtml(post.title)}</h3>
          <p class="post-body">${escapeHtml(post.body)}</p>
          <div class="post-actions">
            <button type="button" class="btn btn-put btn-edit-card" data-id="${escapeHtml(post.id)}">
              Edit (PUT)
            </button>
            <button type="button" class="btn btn-delete btn-delete-card" data-id="${escapeHtml(post.id)}">
              Hapus (DELETE)
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  postsGrid.innerHTML = cardsHtml;
}

function switchTab(tabName) {
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    const isActive = btn.dataset.tab === tabName;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-selected", String(isActive));
  });

  document.querySelectorAll(".tab-panel").forEach((panel) => {
    panel.classList.toggle("active", panel.id === `panel-${tabName}`);
  });
}

// ======================================================
// Implementasi 4 Metode HTTP dengan Fetch API (async/await)
// ======================================================

/**
 * 1. GET — Mengambil data dari API
 */
async function fetchPosts({ limit = 8, postId = "" } = {}) {
  const url = postId ? `${API_BASE_URL}/${postId}` : `${API_BASE_URL}?_limit=${limit}`;
  const startTime = performance.now();
  setLoading(true);

  try {
    const response = await fetch(url, { method: "GET" });
    const durationMs = Math.round(performance.now() - startTime);

    if (!response.ok) {
      throw new Error(`HTTP Error ${response.status}: Data tidak ditemukan.`);
    }

    const data = await response.json();
    console.log("[GET] Response:", data);

    // Pastikan data berupa array agar selalu dapat di-mapping ke DOM
    postsState = Array.isArray(data) ? data : [data];
    renderPosts(postsState);

    markMethodTested("GET");
    updateInspector({
      method: "GET",
      url,
      status: response.status,
      statusText: response.statusText || "OK",
      ok: response.ok,
      durationMs,
      data,
    });

    showToast(`GET berhasil memuat ${postsState.length} post.`, "get");
  } catch (error) {
    const durationMs = Math.round(performance.now() - startTime);
    console.error("[GET] Error:", error);
    updateInspector({
      method: "GET",
      url,
      status: 404,
      statusText: "Error",
      ok: false,
      durationMs,
      data: { error: error.message },
    });
    showToast(`GET gagal: ${error.message}`, "error");
  } finally {
    setLoading(false);
  }
}

/**
 * 2. POST — Menambahkan data baru ke API
 */
async function createPost({ userId, title, body }) {
  const url = API_BASE_URL;
  const startTime = performance.now();
  setLoading(true);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=UTF-8",
      },
      body: JSON.stringify({
        userId: Number(userId),
        title,
        body,
      }),
    });

    const durationMs = Math.round(performance.now() - startTime);

    if (!response.ok) {
      throw new Error(`HTTP Error ${response.status}: Gagal menambahkan data.`);
    }

    const createdPost = await response.json();
    console.log("[POST] Response:", createdPost);

    // Tambahkan data baru ke state dan render ulang ke DOM
    const newPostItem = { ...createdPost, _status: "new" };
    postsState = [newPostItem, ...postsState];
    renderPosts(postsState);

    markMethodTested("POST");
    updateInspector({
      method: "POST",
      url,
      status: response.status,
      statusText: response.statusText || "Created",
      ok: response.ok,
      durationMs,
      data: createdPost,
    });

    showToast(`POST berhasil! Post baru dibuat dengan ID #${createdPost.id}.`, "post");
  } catch (error) {
    const durationMs = Math.round(performance.now() - startTime);
    console.error("[POST] Error:", error);
    updateInspector({
      method: "POST",
      url,
      status: 500,
      statusText: "Error",
      ok: false,
      durationMs,
      data: { error: error.message },
    });
    showToast(`POST gagal: ${error.message}`, "error");
  } finally {
    setLoading(false);
  }
}

/**
 * 3. PUT — Memperbarui data yang ada berdasarkan ID
 */
async function updatePost({ id, userId, title, body }) {
  const url = `${API_BASE_URL}/${id}`;
  const startTime = performance.now();
  setLoading(true);

  try {
    const response = await fetch(url, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json; charset=UTF-8",
      },
      body: JSON.stringify({
        id: Number(id),
        userId: Number(userId),
        title,
        body,
      }),
    });

    const durationMs = Math.round(performance.now() - startTime);

    if (!response.ok) {
      throw new Error(`HTTP Error ${response.status}: Gagal memperbarui Post #${id}.`);
    }

    const updatedPost = await response.json();
    console.log("[PUT] Response:", updatedPost);

    // Update data di state jika ada, atau tambahkan di atas agar terlihat di DOM
    const exists = postsState.some((p) => Number(p.id) === Number(id));
    if (exists) {
      postsState = postsState.map((post) =>
        Number(post.id) === Number(id) ? { ...updatedPost, _status: "updated" } : post
      );
    } else {
      postsState = [{ ...updatedPost, _status: "updated" }, ...postsState];
    }

    renderPosts(postsState);

    markMethodTested("PUT");
    updateInspector({
      method: "PUT",
      url,
      status: response.status,
      statusText: response.statusText || "OK",
      ok: response.ok,
      durationMs,
      data: updatedPost,
    });

    showToast(`PUT berhasil memperbarui Post #${id}.`, "put");
  } catch (error) {
    const durationMs = Math.round(performance.now() - startTime);
    console.error("[PUT] Error:", error);
    updateInspector({
      method: "PUT",
      url,
      status: 500,
      statusText: "Error",
      ok: false,
      durationMs,
      data: { error: error.message },
    });
    showToast(`PUT gagal: ${error.message}`, "error");
  } finally {
    setLoading(false);
  }
}

/**
 * 4. DELETE — Menghapus data berdasarkan ID
 */
async function deletePost(id) {
  const url = `${API_BASE_URL}/${id}`;
  const startTime = performance.now();
  setLoading(true);

  try {
    const response = await fetch(url, {
      method: "DELETE",
    });

    const durationMs = Math.round(performance.now() - startTime);

    if (!response.ok) {
      throw new Error(`HTTP Error ${response.status}: Gagal menghapus Post #${id}.`);
    }

    const data = await response.json();
    console.log("[DELETE] Response:", data);

    // Hapus post dari state dan render ulang DOM
    postsState = postsState.filter((post) => Number(post.id) !== Number(id));
    renderPosts(postsState);

    markMethodTested("DELETE");
    updateInspector({
      method: "DELETE",
      url,
      status: response.status,
      statusText: response.statusText || "OK",
      ok: response.ok,
      durationMs,
      data: {
        message: `Post #${id} berhasil dihapus (simulasi JSONPlaceholder).`,
        apiResponse: data,
      },
    });

    showToast(`DELETE berhasil menghapus Post #${id}.`, "delete");
  } catch (error) {
    const durationMs = Math.round(performance.now() - startTime);
    console.error("[DELETE] Error:", error);
    updateInspector({
      method: "DELETE",
      url,
      status: 500,
      statusText: "Error",
      ok: false,
      durationMs,
      data: { error: error.message },
    });
    showToast(`DELETE gagal: ${error.message}`, "error");
  } finally {
    setLoading(false);
  }
}

// ======================================================
// Event Listeners
// ======================================================

// Navigasi Tab
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});

// Submit GET
formGet.addEventListener("submit", async (e) => {
  e.preventDefault();
  const limit = document.getElementById("get-limit").value;
  const postId = document.getElementById("get-id").value.trim();
  await fetchPosts({ limit, postId });
});

document.getElementById("btn-reset-get").addEventListener("click", async () => {
  document.getElementById("get-limit").value = "8";
  document.getElementById("get-id").value = "";
  searchInput.value = "";
  await fetchPosts({ limit: 8 });
});

// Submit POST
formPost.addEventListener("submit", async (e) => {
  e.preventDefault();
  const userId = document.getElementById("post-user-id").value;
  const title = document.getElementById("post-title").value.trim();
  const body = document.getElementById("post-body").value.trim();

  if (!title || !body) return;

  await createPost({ userId, title, body });
  formPost.reset();
  document.getElementById("post-user-id").value = "1";
});

document.getElementById("btn-fill-post").addEventListener("click", () => {
  document.getElementById("post-user-id").value = "1";
  document.getElementById("post-title").value = "Implementasi Fetch API dengan Async/Await";
  document.getElementById("post-body").value =
    "Post ini ditambahkan menggunakan metode HTTP POST ke endpoint JSONPlaceholder lalu di-mapping langsung ke HTML DOM.";
});

// Submit PUT
formPut.addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = document.getElementById("put-id").value;
  const userId = document.getElementById("put-user-id").value;
  const title = document.getElementById("put-title").value.trim();
  const body = document.getElementById("put-body").value.trim();

  if (!id || !title || !body) return;

  await updatePost({ id, userId, title, body });
});

document.getElementById("btn-fill-put").addEventListener("click", () => {
  document.getElementById("put-id").value = "1";
  document.getElementById("put-user-id").value = "1";
  document.getElementById("put-title").value = "Judul Post #1 Diperbarui via PUT";
  document.getElementById("put-body").value =
    "Konten Post #1 berhasil diperbarui menggunakan metode HTTP PUT dengan Fetch API asynchronous.";
});

// Submit DELETE
formDelete.addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = document.getElementById("delete-id").value;
  if (!id) return;
  await deletePost(id);
});

// Delegasi event untuk tombol Edit (PUT) dan Hapus (DELETE) pada setiap kartu post
postsGrid.addEventListener("click", async (e) => {
  const editBtn = e.target.closest(".btn-edit-card");
  if (editBtn) {
    const id = Number(editBtn.dataset.id);
    const post = postsState.find((p) => Number(p.id) === id);
    if (post) {
      document.getElementById("put-id").value = post.id;
      document.getElementById("put-user-id").value = post.userId;
      document.getElementById("put-title").value = post.title;
      document.getElementById("put-body").value = post.body;
      switchTab("put");
      document.getElementById("put-title").focus();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    return;
  }

  const deleteBtn = e.target.closest(".btn-delete-card");
  if (deleteBtn) {
    const id = Number(deleteBtn.dataset.id);
    await deletePost(id);
  }
});

// Pencarian & Refresh daftar post
searchInput.addEventListener("input", () => renderPosts(postsState));
document.getElementById("btn-refresh-posts").addEventListener("click", () => {
  const limit = document.getElementById("get-limit").value || 8;
  fetchPosts({ limit });
});

// Bersihkan riwayat request
document.getElementById("btn-clear-history").addEventListener("click", () => {
  requestHistory = [];
  renderHistory();
});

// Muat data awal otomatis saat halaman selesai dimuat
document.addEventListener("DOMContentLoaded", () => {
  fetchPosts({ limit: 8 });
});
