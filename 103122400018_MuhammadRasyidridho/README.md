# Laporan Praktikum — Fetch API & Asynchronous JavaScript

Aplikasi web berbasis HTML, CSS, dan JavaScript vanilla untuk **Tugas 3 — Fetch API & JSONPlaceholder** (Praktikum Pemrograman Web). Proyek ini mengimplementasikan empat metode HTTP (**GET**, **POST**, **PUT**, **DELETE**) menggunakan `async/await`, serta me-mapping hasil respons API ke halaman HTML melalui JavaScript DOM.

## 📂 Struktur Folder

```text
103122400018_MuhammadRasyidridho/
├── index.html      # Struktur UI & navigasi sidebar responsif
├── styles.css      # Desain monokrom (hitam, outline putih, teks putih/abu)
├── script.js       # Implementasi Fetch API async/await & DOM mapping
├── .prettierrc     # Konfigurasi format kode (tabWidth: 2)
└── README.md       # Laporan hasil praktikum
```

## 🎨 Tema & Referensi Desain

Tata letak mengadaptasi gaya sidebar responsif dari **Tugas 2 sebelumnya** (`103122400018_MuhammadRasyidRidho`), dengan penyesuaian palet warna monokrom:

| Elemen | Nilai Warna |
|--------|-------------|
| Background Utama | `#000000` (Hitam) |
| Background Sidebar & Panel | `#050505` / `#0a0a0a` |
| Outline / Border | `#ffffff` (aktif/aksen) & `rgba(255, 255, 255, 0.22)` (halus) |
| Teks Utama | `#ffffff` (Putih) |
| Teks Sekunder / Muted | `#b3b3b3` / `#808080` (Abu-abu) |

## 🌐 Cara Menjalankan

Buka file `index.html` langsung di browser, atau jalankan menggunakan **Live Server**. Pastikan perangkat terhubung ke internet karena aplikasi mengambil data langsung dari `https://jsonplaceholder.typicode.com/posts`.

## 🧪 Implementasi Metode HTTP

Seluruh permintaan API dijalankan melalui fungsi helper `apiRequest(method, url, options)` berbasis `fetch()` dengan `async/await` dan penanganan error `try/catch`.

| Metode | Endpoint | Deskripsi & Hasil |
|--------|----------|-------------------|
| **GET** | `/posts` & `/posts/{id}` | Mengambil seluruh data posts atau satu post berdasarkan ID, lalu me-mapping setiap objek menjadi kartu HTML menggunakan DOM (`document.createElement` & `DocumentFragment`). Respons umumnya `200 OK`. |
| **POST** | `/posts` | Mengirim payload JSON (`title`, `body`, `userId`) untuk menambahkan data baru. Item hasil respons (`201 Created`) langsung ditambahkan ke daftar DOM. |
| **PUT** | `/posts/{id}` | Memperbarui data post berdasarkan ID menggunakan payload JSON baru (`200 OK`). Form PUT juga dapat terisi otomatis melalui tombol **Edit (PUT)** pada setiap kartu. |
| **DELETE** | `/posts/{id}` | Menghapus data post berdasarkan ID (`200 OK`) dan menghapus kartu terkait dari tampilan DOM lokal. |

> **Catatan:** JSONPlaceholder adalah API *mock* untuk pengujian, sehingga perubahan dari **POST**, **PUT**, dan **DELETE** tidak tersimpan secara permanen di server. Aplikasi menyinkronkan perubahan tersebut ke state lokal agar perubahan langsung terlihat di UI.

## ✨ Fitur Tambahan

- **Pencarian & Filter Jumlah Data** — Filter kartu post berdasarkan ID, judul, atau isi serta opsi tampil 6 / 12 / 24 / 100 post.
- **Indikator Progres Metode HTTP** — Sidebar menampilkan badge status (`GET`, `POST`, `PUT`, `DELETE`) yang otomatis tercentang setelah metode berhasil dicoba (`0/4` hingga `4/4`).
- **Response Inspector & Riwayat Request** — Menampilkan metode terakhir, URL, kode status HTTP, durasi respons (`ms`), payload JSON terformat, serta tabel riwayat request.
- **Aksesibilitas & Responsif** — Navigasi sidebar berubah menjadi *slide-over drawer* pada layar mobile, dan teks API dirender dengan `textContent` untuk mencegah injeksi HTML.
