const API_URL = "https://jsonplaceholder.typicode.com/posts";

const btnGet = document.getElementById("btnGet");
const btnPost = document.getElementById("btnPost");
const btnPut = document.getElementById("btnPut");
const btnDelete = document.getElementById("btnDelete");

const postTitleInput = document.getElementById("postTitle");
const postBodyInput = document.getElementById("postBody");
const postIdInput = document.getElementById("postId");

const statusBadge = document.getElementById("statusBadge");
const apiResponse = document.getElementById("apiResponse");
const postsList = document.getElementById("postsList");

// Helper untuk menampilkan status dan hasil JSON
function showResponse(method, status, data) {
  statusBadge.textContent = `${method} — HTTP ${status}`;
  apiResponse.textContent = JSON.stringify(data, null, 2);
}

// Helper untuk mapping data ke HTML menggunakan DOM
function renderPosts(posts) {
  postsList.innerHTML = "";

  posts.forEach((post) => {
    const card = document.createElement("div");
    card.className = "post-item";
    card.innerHTML = `
      <div class="post-id">Post #${post.id}</div>
      <h3>${post.title}</h3>
      <p>${post.body}</p>
    `;
    postsList.appendChild(card);
  });
}

// 1. GET — Mengambil data dari API (dibatasi 6 item agar rapi)
async function getPosts() {
  try {
    statusBadge.textContent = "GET — Mengambil data...";
    const response = await fetch(`${API_URL}?_limit=6`);
    const data = await response.json();

    showResponse("GET", response.status, data);
    renderPosts(data);
  } catch (error) {
    statusBadge.textContent = "GET — Gagal";
    apiResponse.textContent = `Error: ${error.message}`;
  }
}

// 2. POST — Menambahkan data baru
async function createPost() {
  const title = postTitleInput.value.trim() || "Judul Post Baru";
  const body = postBodyInput.value.trim() || "Isi post percobaan menggunakan Fetch API POST.";

  try {
    statusBadge.textContent = "POST — Mengirim data...";
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=UTF-8",
      },
      body: JSON.stringify({
        title: title,
        body: body,
        userId: 1,
      }),
    });

    const data = await response.json();
    showResponse("POST", response.status, data);

    // Tambahkan hasil POST ke tampilan DOM paling atas
    const card = document.createElement("div");
    card.className = "post-item";
    card.innerHTML = `
      <div class="post-id">Post #${data.id} (Baru)</div>
      <h3>${data.title}</h3>
      <p>${data.body}</p>
    `;
    if (postsList.querySelector(".muted")) {
      postsList.innerHTML = "";
    }
    postsList.prepend(card);
  } catch (error) {
    statusBadge.textContent = "POST — Gagal";
    apiResponse.textContent = `Error: ${error.message}`;
  }
}

// 3. PUT — Memperbarui data berdasarkan ID
async function updatePost() {
  const id = postIdInput.value || 1;
  const title = postTitleInput.value.trim() || "Judul Post Diperbarui (PUT)";
  const body = postBodyInput.value.trim() || "Isi post telah diperbarui menggunakan metode PUT.";

  try {
    statusBadge.textContent = `PUT — Memperbarui Post #${id}...`;
    const response = await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json; charset=UTF-8",
      },
      body: JSON.stringify({
        id: Number(id),
        title: title,
        body: body,
        userId: 1,
      }),
    });

    const data = await response.json();
    showResponse("PUT", response.status, data);
  } catch (error) {
    statusBadge.textContent = "PUT — Gagal";
    apiResponse.textContent = `Error: ${error.message}`;
  }
}

// 4. DELETE — Menghapus data berdasarkan ID
async function deletePost() {
  const id = postIdInput.value || 1;

  try {
    statusBadge.textContent = `DELETE — Menghapus Post #${id}...`;
    const response = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
    });

    showResponse("DELETE", response.status, {
      message: `Post dengan ID ${id} berhasil dihapus (simulasi JSONPlaceholder).`,
    });
  } catch (error) {
    statusBadge.textContent = "DELETE — Gagal";
    apiResponse.textContent = `Error: ${error.message}`;
  }
}

// Event Listener tombol
btnGet.addEventListener("click", getPosts);
btnPost.addEventListener("click", createPost);
btnPut.addEventListener("click", updatePost);
btnDelete.addEventListener("click", deletePost);