// Watermark: NIM: 103122400018 | Nama: Muhammad Rasyid Ridho

const API = "https://jsonplaceholder.typicode.com/posts";
const state = { posts: [], tried: new Set() };

const $ = (id) => document.getElementById(id);
const sidebar = $("sidebar");
const overlay = $("overlay");
const notice = $("notice");
const postsEl = $("posts");

function toggleMenu(open) {
  sidebar.classList.toggle("open", open);
  overlay.hidden = !open;
}
$("menu-btn").addEventListener("click", () => toggleMenu(!sidebar.classList.contains("open")));
overlay.addEventListener("click", () => toggleMenu(false));

function showView(name) {
  document.querySelectorAll(".view").forEach((el) => {
    el.hidden = el.id !== `view-${name}`;
  });
  document.querySelectorAll(".nav-link").forEach((btn) => {
    btn.dataset.view === name
      ? btn.setAttribute("aria-current", "page")
      : btn.removeAttribute("aria-current");
  });
  toggleMenu(false);
}
document.querySelectorAll(".nav-link").forEach((btn) => {
  btn.addEventListener("click", () => showView(btn.dataset.view));
});

function showNotice(text) {
  if (!notice) return;
  notice.textContent = text;
  notice.hidden = false;
}

function saveResponse(method, url, status, data) {
  state.tried.add(method);
  const progressEl = $("progress");
  if (progressEl) progressEl.textContent = `Dicoba: ${state.tried.size}/4`;
  const navBtn = document.querySelector(`.nav-link[data-view="${method.toLowerCase()}"]`);
  if (navBtn) navBtn.classList.add("done");

  $("resp-meta").textContent = `${method} ${url.replace("https://jsonplaceholder.typicode.com", "")} · ${status}`;
  $("resp-json").textContent = JSON.stringify(data, null, 2);
}

async function request(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json; charset=UTF-8" },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  saveResponse(method, url, res.status, data);
  return { status: res.status, data };
}

function renderPosts() {
  const q = $("search").value.trim().toLowerCase();
  const limit = Number($("limit").value);
  const filtered = state.posts.filter(
    (p) => !q || p.title.toLowerCase().includes(q) || p.body.toLowerCase().includes(q)
  );
  const visible = filtered.slice(0, limit);

  postsEl.innerHTML = "";
  $("summary").textContent = `Menampilkan ${visible.length} dari ${filtered.length} posts`;

  visible.forEach((post) => {
    const card = document.createElement("article");
    card.className = "card post-card";

    const meta = document.createElement("span");
    meta.className = "muted";
    meta.textContent = `#${post.id} · User ${post.userId}`;

    const title = document.createElement("h3");
    title.textContent = post.title;

    const body = document.createElement("p");
    body.textContent = post.body;

    const actions = document.createElement("div");
    actions.className = "post-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn btn-outline btn-sm";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => {
      $("put-id").value = post.id;
      $("put-user").value = post.userId;
      $("put-title").value = post.title;
      $("put-body").value = post.body;
      showView("put");
    });

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn btn-outline btn-sm";
    delBtn.textContent = "Hapus";
    delBtn.addEventListener("click", () => deletePost(post.id));

    actions.append(editBtn, delBtn);
    card.append(meta, title, body, actions);
    postsEl.appendChild(card);
  });
}

async function getPosts() {
  try {
    $("summary").textContent = "Memuat...";
    const { status, data } = await request("GET", API);
    state.posts = data;
    renderPosts();
    showNotice(`GET berhasil (${status}) — ${data.length} posts dimuat.`);
  } catch (err) {
    showNotice(`GET gagal: ${err.message}`);
  }
}

$("form-post").addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    userId: Number($("post-user").value),
    title: $("post-title").value.trim(),
    body: $("post-body").value.trim(),
  };
  try {
    const { status, data } = await request("POST", API, payload);
    state.posts.unshift({ ...payload, id: data.id || state.posts.length + 1 });
    renderPosts();
    e.target.reset();
    $("post-user").value = 1;
    showNotice(`POST berhasil (${status}) — ID #${data.id}.`);
    showView("get");
  } catch (err) {
    showNotice(`POST gagal: ${err.message}`);
  }
});

$("form-put").addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = Number($("put-id").value);
  const payload = {
    id,
    userId: Number($("put-user").value),
    title: $("put-title").value.trim(),
    body: $("put-body").value.trim(),
  };
  try {
    const { status } = await request("PUT", `${API}/${id}`, payload);
    const idx = state.posts.findIndex((p) => p.id === id);
    if (idx !== -1) state.posts[idx] = payload;
    else state.posts.unshift(payload);
    renderPosts();
    showNotice(`PUT berhasil (${status}) — Post #${id} diperbarui.`);
    showView("get");
  } catch (err) {
    showNotice(`PUT gagal: ${err.message}`);
  }
});

async function deletePost(id) {
  try {
    const { status } = await request("DELETE", `${API}/${id}`);
    state.posts = state.posts.filter((p) => p.id !== Number(id));
    renderPosts();
    showNotice(`DELETE berhasil (${status}) — Post #${id} dihapus.`);
  } catch (err) {
    showNotice(`DELETE gagal: ${err.message}`);
  }
}

$("form-delete").addEventListener("submit", async (e) => {
  e.preventDefault();
  await deletePost($("delete-id").value);
  showView("get");
});

$("btn-refresh").addEventListener("click", getPosts);
$("search").addEventListener("input", renderPosts);
$("limit").addEventListener("change", renderPosts);

getPosts();
