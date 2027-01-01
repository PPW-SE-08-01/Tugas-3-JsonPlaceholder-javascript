# Tugas 3 — Fetch API & Asynchronous JavaScript (JSONPlaceholder)

Laporan Hasil Praktikum Pemrograman Web mengenai penggunaan **Fetch API** dengan **Asynchronous JavaScript (`async/await`)** terhadap REST API publik [JSONPlaceholder](https://jsonplaceholder.typicode.com/).

## Identitas Praktikan

| Keterangan | Detail |
| :--- | :--- |
| **Nama** | Aradea Satria Permana |
| **NIM** | 103122400014 |
| **Mata Kuliah** | Praktikum Pemrograman Web (PPW) |
| **Tugas** | Tugas 3 — Fetch API & Asynchronous JavaScript |
| **API Endpoint** | `https://jsonplaceholder.typicode.com/posts` |

---

## Tujuan Praktikum

1. Memahami cara kerja komunikasi HTTP asynchronous di JavaScript menggunakan **Fetch API** dan sintaks **`async/await`**.
2. Mengimplementasikan empat metode HTTP utama dalam operasi CRUD:
   - **`GET`** — Mengambil data dari API.
   - **`POST`** — Menambahkan data baru ke API.
   - **`PUT`** — Memperbarui data yang sudah ada berdasarkan ID.
   - **`DELETE`** — Menghapus data berdasarkan ID.
3. Melakukan **mapping data** hasil respons API (menggunakan `Array.prototype.map()`) dan merendernya ke dalam **HTML DOM**.
4. Menampilkan serta memeriksa detail respons API (status HTTP, endpoint, waktu respons, dan body JSON) baik di antarmuka web maupun di Console DevTools.

---

## Struktur Folder

```text
103122400014_AradeaSatriaPermana/
├── README.md
├── Screenshot/
│   ├── 01_get.png
│   ├── 02_post.png
│   ├── 03_put.png
│   └── 04_delete.png
└── Source_Code/
    ├── index.html
    ├── style.css
    └── script.js
```

---

## Penjelasan Implementasi

### 1. Struktur Antarmuka (`Source_Code/index.html` & `Source_Code/style.css`)
Aplikasi dibangun menggunakan HTML5 semantik dan CSS modern (CSS Variables, Flexbox, dan CSS Grid) dengan komponen utama:
- **Status Checklist Metode HTTP**: Indikator otomatis (`GET`, `POST`, `PUT`, `DELETE`) yang berubah status menjadi `Berhasil ✓` setiap kali metode selesai diuji.
- **Panel Kontrol CRUD Berbasis Tab**: Menyediakan formulir khusus untuk masing-masing metode HTTP (`GET`, `POST`, `PUT`, dan `DELETE`) beserta tombol bantu isi contoh data.
- **Inspector Respons API**: Menampilkan metode HTTP, URL endpoint, kode status (`200 OK` / `201 Created`), durasi request (`ms`), body JSON mentah yang diformat rapi, serta daftar **Riwayat Request**.
- **Daftar Data Posts (DOM Grid)**: Menampilkan kartu-kartu data hasil mapping dengan fitur pencarian (*live filter*), tombol **Edit (PUT)** langsung dari kartu, dan tombol **Hapus (DELETE)** langsung dari kartu.

### 2. Implementasi Fetch API & `async/await` (`Source_Code/script.js`)

Seluruh komunikasi API dibungkus dalam fungsi `async` dengan blok `try / catch / finally` dan pengecekan `response.ok`.

#### a. Metode `GET` — Mengambil Data
```javascript
async function fetchPosts({ limit = 8, postId = "" } = {}) {
  const url = postId ? `${API_BASE_URL}/${postId}` : `${API_BASE_URL}?_limit=${limit}`;
  const response = await fetch(url, { method: "GET" });
  if (!response.ok) throw new Error(`HTTP Error ${response.status}`);
  const data = await response.json();
  postsState = Array.isArray(data) ? data : [data];
  renderPosts(postsState);
}
```

#### b. Metode `POST` — Menambahkan Data
```javascript
async function createPost({ userId, title, body }) {
  const response = await fetch(API_BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=UTF-8" },
    body: JSON.stringify({ userId: Number(userId), title, body }),
  });
  if (!response.ok) throw new Error(`HTTP Error ${response.status}`);
  const createdPost = await response.json();
  postsState = [{ ...createdPost, _status: "new" }, ...postsState];
  renderPosts(postsState);
}
```

#### c. Metode `PUT` — Memperbarui Data
```javascript
async function updatePost({ id, userId, title, body }) {
  const response = await fetch(`${API_BASE_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json; charset=UTF-8" },
    body: JSON.stringify({ id: Number(id), userId: Number(userId), title, body }),
  });
  if (!response.ok) throw new Error(`HTTP Error ${response.status}`);
  const updatedPost = await response.json();
  postsState = postsState.map((post) =>
    Number(post.id) === Number(id) ? { ...updatedPost, _status: "updated" } : post
  );
  renderPosts(postsState);
}
```

#### d. Metode `DELETE` — Menghapus Data
```javascript
async function deletePost(id) {
  const response = await fetch(`${API_BASE_URL}/${id}`, { method: "DELETE" });
  if (!response.ok) throw new Error(`HTTP Error ${response.status}`);
  const data = await response.json();
  postsState = postsState.filter((post) => Number(post.id) !== Number(id));
  renderPosts(postsState);
}
```

### 3. Mapping Data ke HTML DOM
Data array dari API diubah menjadi elemen HTML menggunakan `Array.prototype.map()` dan dirender ke `#posts-grid` setelah melalui fungsi `escapeHtml()` untuk mencegah XSS:

```javascript
const cardsHtml = filteredPosts
  .map((post) => `
    <article class="${cardClass}" data-id="${escapeHtml(post.id)}">
      <div class="post-meta">
        <span class="post-id-tag">ID #${escapeHtml(post.id)}</span>
        <span>User #${escapeHtml(post.userId)}</span>
      </div>
      <h3 class="post-title">${escapeHtml(post.title)}</h3>
      <p class="post-body">${escapeHtml(post.body)}</p>
    </article>
  `)
  .join("");

postsGrid.innerHTML = cardsHtml;
```

---

## Hasil Pengujian

Keempat metode HTTP telah diuji langsung terhadap endpoint `https://jsonplaceholder.typicode.com/posts` dengan ringkasan hasil sebagai berikut:

| No | Metode | Endpoint | Status Respons | Hasil pada Antarmuka & DOM |
| :-: | :---: | :--- | :---: | :--- |
| 1 | **GET** | `/posts?_limit=8` | `200 OK` | Mengambil 8 data post dan me-mapping seluruhnya menjadi 8 kartu HTML di DOM. |
| 2 | **POST** | `/posts` | `201 Created` | Mengembalikan objek baru ber-ID `#101` dan menambahkannya di urutan teratas DOM dengan label **Baru (POST)**. |
| 3 | **PUT** | `/posts/1` | `200 OK` | Memperbarui judul dan isi Post `#1` serta menandai kartu dengan label **Diperbarui (PUT)**. |
| 4 | **DELETE** | `/posts/2` | `200 OK` | Menghapus Post `#2` (respons `{}` dari JSONPlaceholder) dan langsung menghapus kartu `#2` dari DOM. |

### 1. Pengujian `GET` (Mengambil & Mapping Data)
Saat halaman dibuka (atau saat tombol **Jalankan GET Request** ditekan), aplikasi memanggil `GET /posts?_limit=8`. Inspector menampilkan status `200 OK` beserta array JSON, dan 8 kartu post tampil melalui proses `.map()`.

![Hasil Pengujian GET](./Screenshot/01_get.png)

### 2. Pengujian `POST` (Menambahkan Data Baru)
Formulir POST mengirimkan payload JSON (`userId`, `title`, `body`) ke `POST /posts`. API merespons dengan status `201 Created` dan ID `#101`, kemudian kartu baru langsung dirender di posisi pertama daftar post.

![Hasil Pengujian POST](./Screenshot/02_post.png)

### 3. Pengujian `PUT` (Memperbarui Data)
Formulir PUT mengirimkan pembaruan penuh ke `PUT /posts/1`. API mengembalikan data hasil pembaruan dengan status `200 OK`, dan kartu Post `#1` pada DOM langsung diperbarui dengan sorotan visual **Diperbarui (PUT)**.

![Hasil Pengujian PUT](./Screenshot/03_put.png)

### 4. Pengujian `DELETE` (Menghapus Data)
Formulir DELETE mengirimkan permintaan hapus ke `DELETE /posts/2`. API merespons `200 OK` (`{}`), kartu Post `#2` dihapus dari DOM (jumlah kartu berkurang dari 9 menjadi 8), dan keempat indikator metode HTTP di bagian atas telah berstatus `Berhasil ✓`.

![Hasil Pengujian DELETE](./Screenshot/04_delete.png)

---

## Cara Menjalankan Aplikasi

1. Clone atau unduh repository ini.
2. Buka file `Source_Code/index.html` langsung di browser (Chrome, Edge, atau Firefox), atau jalankan melalui ekstensi **Live Server** di VS Code.
3. Pastikan perangkat terhubung ke internet agar request ke `https://jsonplaceholder.typicode.com` dapat diproses.
4. Uji keempat tab metode HTTP (**GET**, **POST**, **PUT**, **DELETE**) dan amati perubahan pada **Inspector Respons API**, **Daftar Data Posts**, serta **Browser DevTools (Console & Network)**.

---

## Catatan & Kesimpulan

- **JSONPlaceholder** merupakan *fake REST API* untuk kebutuhan pengujian dan prototyping. Oleh karena itu, operasi `POST`, `PUT`, dan `DELETE` mengembalikan respons sukses simulasi (`201 Created` / `200 OK`) tanpa mengubah database permanen di server.
- Penggunaan `async/await` bersama Fetch API membuat alur kode asynchronous jauh lebih bersih, mudah dibaca, serta memudahkan penanganan error menggunakan `try/catch`.
- Kombinasi `Array.prototype.map()` dan manipulasi DOM memungkinkan data JSON dari REST API dirender secara dinamis, terstruktur, dan responsif di browser.

---

## Referensi

- [JSONPlaceholder — Free Fake REST API](https://jsonplaceholder.typicode.com/)
- [MDN Web Docs — Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)
- [MDN Web Docs — async function](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function)
