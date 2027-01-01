# Tugas 3 — Fetch API & Asynchronous JavaScript

## Identitas Mahasiswa
- **Nama:** Ghina Hasna Putri Tinimada
- **NIM:** 103122400031
- **Mata Kuliah:** Perancangan dan Pemrograman Web
- **Materi:** Modul 5 (JavaScript, DOM, ES6+, Async/Await, Fetch API) & Modul 7 (AJAX & Konsumsi API)

---

## Deskripsi Singkat

Aplikasi web sederhana untuk mengimplementasikan **Fetch API** dengan **`async/await`** pada mock REST API **JSONPlaceholder**. Berbeda dari contoh umum yang memakai endpoint `/posts`, project ini menggunakan endpoint **`/todos`** dengan lima metode HTTP lengkap:

- **`GET`** — Mengambil 1 data todo berdasarkan ID atau memuat 6 todo sekaligus
- **`POST`** — Menambahkan data todo baru
- **`PUT`** — Memperbarui seluruh data todo berdasarkan ID
- **`PATCH`** — Mengubah sebagian data (`completed` saja) berdasarkan ID
- **`DELETE`** — Menghapus data todo berdasarkan ID

Setiap request juga ditampilkan secara langsung pada panel **Respons API (JSON)** (method, URL, status HTTP, dan payload JSON).

---

## Struktur Folder

```text
103122400031_GhinaHasnaPutriTinimada/
├── README.md
├── assets/
│   └── .gitkeep        (simpan screenshot hasil pengujian di sini)
└── source_code/
    ├── index.html
    ├── style.css
    └── script.js
```

---

## Daftar Endpoint yang Diuji

| Metode | Endpoint | Keterangan | Status yang Diharapkan |
| ------ | -------- | ---------- | ---------------------- |
| `GET` | `/todos/{id}` | Mengambil 1 todo berdasarkan ID | `200 OK` |
| `GET` | `/todos?_limit=6` | Mengambil 6 data todo awal | `200 OK` |
| `POST` | `/todos` | Menambah data todo baru | `201 Created` |
| `PUT` | `/todos/{id}` | Memperbarui seluruh field todo | `200 OK` |
| `PATCH` | `/todos/{id}` | Mengubah status `completed` saja | `200 OK` |
| `DELETE` | `/todos/{id}` | Menghapus data todo | `200 OK` |

---

## Penjelasan Teknis Singkat

1. **HTML5 Semantik & Aksesibilitas:** Menggunakan `<header>`, `<main>`, `<section>`, `<article>`, `<footer>`, serta `<label for="...">` dan `aria-live="polite"`.
2. **CSS Native Responsif:** Menggunakan CSS Grid, Flexbox, CSS Variables, dan `@media` query sehingga rapi di desktop maupun layar kecil.
3. **ES6+ & Async/Await:** Menggunakan `const`/`let`, arrow function, template literals, destructuring, spread operator, dan penanganan error dengan `try...catch`.
4. **Manipulasi DOM Aman:** Data dari API dirender menggunakan `document.createElement()`, `textContent`, dan `replaceChildren()` (menghindari `innerHTML` dari data eksternal).

---

## Catatan

JSONPlaceholder adalah *fake REST API*. Operasi `POST`, `PUT`, `PATCH`, dan `DELETE` bersifat simulasi dan tidak mengubah data secara permanen di server.

---

## Cara Menjalankan

### Cara 1: Buka Langsung
1. Pastikan terhubung ke internet.
2. Masuk ke folder `source_code/` lalu klik dua kali `index.html`.

### Cara 2: Live Server (VS Code)
1. Klik kanan `source_code/index.html`.
2. Pilih **Open with Live Server**.

### Cara 3: Local Server (Python)
```powershell
cd "103122400031_GhinaHasnaPutriTinimada/source_code"
python -m http.server 8000
```
Lalu buka `http://localhost:8000` di browser.

---

## Referensi

1. Modul Praktikum Perancangan dan Pemrograman Web — Universitas Telkom.
2. JSONPlaceholder — https://jsonplaceholder.typicode.com/
3. MDN Web Docs (Fetch API) — https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API
4. MDN Web Docs (Async Function) — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function
