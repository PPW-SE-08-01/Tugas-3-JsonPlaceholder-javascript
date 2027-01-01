"use strict";

const BASE_URL = "https://jsonplaceholder.typicode.com/todos";

// Pemetaan judul tampilan bahasa Indonesia untuk data awal GET dari JSONPlaceholder
// (data asli dari server tetap ditampilkan apa adanya di panel Respons API)
const judulIndonesia = {
    1: "lagi belajar",
    2: "Lagi belajar HTML & CSS",
    3: "Lagi belajar JavaScript DOM",
    4: "Lagi belajar Fetch API",
    5: "Lagi belajar Async & Await",
    6: "Mengerjakan Tugas 3 Praktikum Web",
};

const formatTodoTampilan = (item) => ({
    ...item,
    title: judulIndonesia[item.id] || item.title,
});

// Elemen output dan panel respons
const getOutput = document.getElementById("getOutput");
const postOutput = document.getElementById("postOutput");
const putOutput = document.getElementById("putOutput");
const patchOutput = document.getElementById("patchOutput");
const deleteOutput = document.getElementById("deleteOutput");

const statusBadge = document.getElementById("statusBadge");
const metaMethod = document.getElementById("metaMethod");
const metaUrl = document.getElementById("metaUrl");
const rawResponse = document.getElementById("rawResponse");

// Helper: menampilkan respons JSON mentah di panel bawah
const tampilkanRespons = (method, url, status, ok, data) => {
    metaMethod.textContent = method;
    metaUrl.textContent = url;
    statusBadge.textContent = `HTTP ${status}`;
    statusBadge.className = `status-badge ${ok ? "is-ok" : "is-err"}`;
    rawResponse.textContent = JSON.stringify(data, null, 2);
};

// Helper: membuat pesan status aman menggunakan textContent
const buatPesan = (teks, tipe = "info") => {
    const p = document.createElement("p");
    p.className = `msg msg-${tipe}`;
    p.textContent = teks;
    return p;
};

// Helper: membuat kartu todo aman menggunakan createElement & textContent
const buatKartuTodo = ({ id, userId, title, completed }) => {
    const card = document.createElement("article");
    card.className = `todo-item ${completed ? "is-done" : "is-pending"}`;

    const top = document.createElement("div");
    top.className = "todo-item-top";

    const idSpan = document.createElement("span");
    idSpan.className = "todo-id";
    idSpan.textContent = `Todo #${id}`;

    const statusSpan = document.createElement("span");
    statusSpan.className = `status-pill ${completed ? "is-done" : "is-pending"}`;
    statusSpan.textContent = completed ? "Selesai" : "Belum Selesai";

    top.append(idSpan, statusSpan);

    const judul = document.createElement("p");
    judul.className = "todo-title";
    judul.textContent = title;

    const meta = document.createElement("p");
    meta.className = "todo-meta";
    meta.textContent = `User ID: ${userId} | completed: ${completed}`;

    card.append(top, judul, meta);
    return card;
};

// 1a. GET — Ambil 1 todo berdasarkan ID
async function ambilSatuTodo(id) {
    const url = `${BASE_URL}/${id}`;
    getOutput.replaceChildren(buatPesan("Memuat data todo...", "info"));

    try {
        const response = await fetch(url);
        const data = await response.json();
        tampilkanRespons("GET", url, response.status, response.ok, data);

        if (!response.ok) {
            throw new Error(`Todo ID ${id} tidak ditemukan (HTTP ${response.status}).`);
        }

        getOutput.replaceChildren(buatKartuTodo(formatTodoTampilan(data)));
    } catch (error) {
        getOutput.replaceChildren(buatPesan(`Gagal mengambil data: ${error.message}`, "error"));
    }
}

// 1b. GET — Ambil daftar beberapa todo
async function ambilDaftarTodo(limit = 6) {
    const url = `${BASE_URL}?_limit=${limit}`;
    getOutput.replaceChildren(buatPesan(`Memuat ${limit} todo...`, "info"));

    try {
        const response = await fetch(url);
        const data = await response.json();
        tampilkanRespons("GET", url, response.status, response.ok, data);

        if (!response.ok) {
            throw new Error(`Server mengembalikan HTTP ${response.status}.`);
        }

        const list = document.createElement("div");
        list.className = "todo-list";
        data.forEach((item) => list.appendChild(buatKartuTodo(formatTodoTampilan(item))));
        getOutput.replaceChildren(list);
    } catch (error) {
        getOutput.replaceChildren(buatPesan(`Gagal memuat daftar: ${error.message}`, "error"));
    }
}

// 2. POST — Tambah todo baru
async function tambahTodo(payload) {
    postOutput.replaceChildren(buatPesan("Mengirim data baru (POST)...", "info"));

    try {
        const response = await fetch(BASE_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json; charset=UTF-8" },
            body: JSON.stringify(payload),
        });
        const data = await response.json();
        tampilkanRespons("POST", BASE_URL, response.status, response.ok, data);

        if (!response.ok) {
            throw new Error(`POST gagal dengan HTTP ${response.status}.`);
        }

        postOutput.replaceChildren(
            buatPesan(`Berhasil menambahkan todo (HTTP ${response.status}).`, "success"),
            buatKartuTodo(data)
        );
    } catch (error) {
        postOutput.replaceChildren(buatPesan(`Gagal menambah data: ${error.message}`, "error"));
    }
}

// 3. PUT — Perbarui seluruh field todo berdasarkan ID
async function perbaruiTodo(id, payload) {
    const url = `${BASE_URL}/${id}`;
    putOutput.replaceChildren(buatPesan("Memperbarui data (PUT)...", "info"));

    try {
        const response = await fetch(url, {
            method: "PUT",
            headers: { "Content-Type": "application/json; charset=UTF-8" },
            body: JSON.stringify({ id, ...payload }),
        });
        const data = await response.json();
        tampilkanRespons("PUT", url, response.status, response.ok, data);

        if (!response.ok) {
            throw new Error(`PUT gagal dengan HTTP ${response.status}.`);
        }

        putOutput.replaceChildren(
            buatPesan(`Berhasil memperbarui todo #${id} (HTTP ${response.status}).`, "success"),
            buatKartuTodo(data)
        );
    } catch (error) {
        putOutput.replaceChildren(buatPesan(`Gagal memperbarui data: ${error.message}`, "error"));
    }
}

// 4. PATCH — Ubah status completed saja
async function ubahStatusTodo(id, completed) {
    const url = `${BASE_URL}/${id}`;
    patchOutput.replaceChildren(buatPesan("Mengubah status (PATCH)...", "info"));

    try {
        const response = await fetch(url, {
            method: "PATCH",
            headers: { "Content-Type": "application/json; charset=UTF-8" },
            body: JSON.stringify({ completed }),
        });
        const data = await response.json();
        tampilkanRespons("PATCH", url, response.status, response.ok, data);

        if (!response.ok) {
            throw new Error(`PATCH gagal dengan HTTP ${response.status}.`);
        }

        patchOutput.replaceChildren(
            buatPesan(`Status todo #${id} diubah ke ${completed} (HTTP ${response.status}).`, "success"),
            buatKartuTodo(data)
        );
    } catch (error) {
        patchOutput.replaceChildren(buatPesan(`Gagal mengubah status: ${error.message}`, "error"));
    }
}

// 5. DELETE — Hapus todo berdasarkan ID
async function hapusTodo(id) {
    const url = `${BASE_URL}/${id}`;
    deleteOutput.replaceChildren(buatPesan("Menghapus data (DELETE)...", "info"));

    try {
        const response = await fetch(url, { method: "DELETE" });
        const data = await response.json();
        tampilkanRespons("DELETE", url, response.status, response.ok, data);

        if (!response.ok) {
            throw new Error(`DELETE gagal dengan HTTP ${response.status}.`);
        }

        deleteOutput.replaceChildren(
            buatPesan(`Todo #${id} berhasil dihapus (HTTP ${response.status}).`, "success")
        );
    } catch (error) {
        deleteOutput.replaceChildren(buatPesan(`Gagal menghapus data: ${error.message}`, "error"));
    }
}

// Event listener form & tombol
document.getElementById("getForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const id = Number(document.getElementById("getId").value);
    ambilSatuTodo(id);
});

document.getElementById("loadListBtn").addEventListener("click", () => {
    ambilDaftarTodo(6);
});

document.getElementById("postForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const title = document.getElementById("postTitle").value.trim();
    const userId = Number(document.getElementById("postUserId").value);
    const completed = document.getElementById("postCompleted").checked;

    if (!title) {
        postOutput.replaceChildren(buatPesan("Judul tugas tidak boleh kosong.", "error"));
        return;
    }

    tambahTodo({ title, userId, completed });
});

document.getElementById("putForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const id = Number(document.getElementById("putId").value);
    const userId = Number(document.getElementById("putUserId").value);
    const title = document.getElementById("putTitle").value.trim();
    const completed = document.getElementById("putCompleted").checked;

    if (!title) {
        putOutput.replaceChildren(buatPesan("Judul baru tidak boleh kosong.", "error"));
        return;
    }

    perbaruiTodo(id, { userId, title, completed });
});

document.getElementById("patchForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const id = Number(document.getElementById("patchId").value);
    const completed = document.getElementById("patchStatus").value === "true";
    ubahStatusTodo(id, completed);
});

document.getElementById("deleteForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const id = Number(document.getElementById("deleteId").value);
    hapusTodo(id);
});

// Muat 6 data awal saat halaman pertama kali dibuka
ambilDaftarTodo(6);
