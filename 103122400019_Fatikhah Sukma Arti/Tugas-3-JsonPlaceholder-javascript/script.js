const API = "https://jsonplaceholder.typicode.com/posts";

const postId = document.getElementById("postId");
const titleInput = document.getElementById("title");
const bodyInput = document.getElementById("body");
const postList = document.getElementById("postList");
const responseBox = document.getElementById("response");

// Menampilkan respons API
function showResponse(status, data) {
  responseBox.textContent =
    "Status: " + status + "\n\n" +
    JSON.stringify(data, null, 2);
}

// Mapping data ke HTML menggunakan DOM
function renderPosts(posts) {
  postList.innerHTML = "";

  posts.forEach((post) => {
    const card = document.createElement("div");
    card.classList.add("post-card");

    const id = document.createElement("small");
    id.textContent = "ID: " + post.id;

    const title = document.createElement("h3");
    title.textContent = post.title;

    const body = document.createElement("p");
    body.textContent = post.body;

    card.appendChild(id);
    card.appendChild(title);
    card.appendChild(body);

    postList.appendChild(card);
  });
}

// GET - Mengambil data
async function getPosts() {
  try {
    const response = await fetch(API);

    if (!response.ok) {
      throw new Error("Gagal mengambil data");
    }

    const data = await response.json();

    renderPosts(data);
    showResponse(response.status, data);

  } catch (error) {
    responseBox.textContent = error.message;
  }
}

// POST - Menambahkan data
async function createPost() {
  if (!titleInput.value || !bodyInput.value) {
    alert("Judul dan isi post wajib diisi!");
    return;
  }

  try {
    const response = await fetch(API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        title: titleInput.value,
        body: bodyInput.value,
        userId: 1
      })
    });

    if (!response.ok) {
      throw new Error("Gagal menambahkan post");
    }

    const data = await response.json();

    showResponse(response.status, data);
    renderPosts([data]);

    alert("Post berhasil ditambahkan!");

  } catch (error) {
    responseBox.textContent = error.message;
  }
}

// PUT - Memperbarui data
async function updatePost() {
  if (!postId.value || !titleInput.value || !bodyInput.value) {
    alert("ID, judul, dan isi post wajib diisi!");
    return;
  }

  try {
    const response = await fetch(`${API}/${postId.value}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        id: Number(postId.value),
        title: titleInput.value,
        body: bodyInput.value,
        userId: 1
      })
    });

    if (!response.ok) {
      throw new Error("Gagal memperbarui post");
    }

    const data = await response.json();

    showResponse(response.status, data);
    renderPosts([data]);

    alert("Post berhasil diperbarui!");

  } catch (error) {
    responseBox.textContent = error.message;
  }
}

// DELETE - Menghapus data
async function deletePost() {
  if (!postId.value) {
    alert("Masukkan ID post yang ingin dihapus!");
    return;
  }

  try {
    const response = await fetch(`${API}/${postId.value}`, {
      method: "DELETE"
    });

    if (!response.ok) {
      throw new Error("Gagal menghapus post");
    }

    const data = await response.json();

    showResponse(response.status, data);

    alert("Post berhasil dihapus!");

  } catch (error) {
    responseBox.textContent = error.message;
  }
}

// Menampilkan data saat halaman dibuka
getPosts();