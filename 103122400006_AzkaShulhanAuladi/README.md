# Tugas 3 - Fetch API & Asynchronous JavaScript (JSONPlaceholder)

**Identitas Mahasiswa:**
- **Nama:** Azka Shulhan Auladi
- **NIM:** 103122400006
- **Kelas:** SE-08-01

## Deskripsi Tugas
Implementasi **Fetch API** dengan pendekatan asynchronous (`async/await`) menggunakan REST API simulasi dari [JSONPlaceholder](https://jsonplaceholder.typicode.com/). Hasil respons dari API ditampilkan pada kotak log JSON serta di-mapping ke elemen HTML menggunakan **JavaScript DOM**.

## Metode HTTP yang Diimplementasikan
1. **GET (`GET /posts?_limit=6`)**
   - Mengambil daftar data post dari JSONPlaceholder (dibatasi 6 item) lalu melakukan mapping ke dalam card HTML menggunakan DOM.
   - Status respons: `HTTP 200 OK`.
2. **POST (`POST /posts`)**
   - Mengirimkan data post baru (`title`, `body`, `userId`) dalam format JSON ke API dan menampilkan hasil respons sekaligus menambahkannya ke tampilan daftar DOM.
   - Status respons: `HTTP 201 Created`.
3. **PUT (`PUT /posts/:id`)**
   - Memperbarui data post berdasarkan ID yang dipilih menggunakan metode `PUT` dengan payload JSON.
   - Status respons: `HTTP 200 OK`.
4. **DELETE (`DELETE /posts/:id`)**
   - Menghapus data post berdasarkan ID yang dipilih (bersifat simulasi karena keterbatasan JSONPlaceholder).
   - Status respons: `HTTP 200 OK`.

## Cara Menjalankan
1. Buka file `index.html` langsung di browser atau gunakan ekstensi **Live Server** di VS Code.
2. Gunakan tombol **GET Data**, **POST Data**, **PUT Update**, dan **DELETE Data** untuk menguji setiap metode HTTP.
3. Periksa hasil status dan data JSON pada bagian **Hasil Respons API** serta tampilan card pada bagian **Daftar Data Posts**.