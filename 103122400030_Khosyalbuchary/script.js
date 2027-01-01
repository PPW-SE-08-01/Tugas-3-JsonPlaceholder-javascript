const BASE_URL = 'https://jsonplaceholder.typicode.com/posts';

const meta = {
    GET: {
        title: 'Ambil Daftar Postingan',
        endpoint: '/posts?_limit=n',
        badge: 'bg-sky-500/20 text-sky-300',
        active: 'bg-sky-500/15 border-sky-500/40 text-sky-200'
    },
    POST: {
        title: 'Buat Postingan Baru',
        endpoint: '/posts',
        badge: 'bg-emerald-500/20 text-emerald-300',
        active: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
    },
    PUT: {
        title: 'Perbarui Postingan',
        endpoint: '/posts/{id}',
        badge: 'bg-amber-500/20 text-amber-300',
        active: 'bg-amber-500/15 border-amber-500/40 text-amber-200'
    },
    DELETE: {
        title: 'Hapus Postingan',
        endpoint: '/posts/{id}',
        badge: 'bg-rose-500/20 text-rose-300',
        active: 'bg-rose-500/15 border-rose-500/40 text-rose-200'
    }
};

function selectMethod(method) {
    // Update sidebar active state
    document.querySelectorAll('.nav-item').forEach(btn => {
        btn.className = 'nav-item w-full flex items-center justify-between px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/70 transition';
    });
    const activeNav = document.getElementById(`nav-${method}`);
    activeNav.className = `nav-item w-full flex items-center justify-between px-4 py-3 rounded-xl border transition ${meta[method].active}`;

    // Show selected form
    document.querySelectorAll('.method-form').forEach(f => f.classList.add('hidden'));
    document.getElementById(`form-${method}`).classList.remove('hidden');

    // Update header info
    const badge = document.getElementById('req-badge');
    badge.textContent = method;
    badge.className = `text-[11px] font-mono font-bold px-2.5 py-1 rounded ${meta[method].badge}`;
    document.getElementById('req-title').textContent = meta[method].title;
    document.getElementById('req-endpoint').textContent = meta[method].endpoint;
}

function updateResponseHeader(statusText, timeMs, isError = false) {
    const statusEl = document.getElementById('res-status');
    const timeEl = document.getElementById('res-time');
    statusEl.textContent = statusText;
    statusEl.className = isError
        ? 'px-2.5 py-0.5 rounded bg-rose-500/20 text-rose-300'
        : 'px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300';
    timeEl.textContent = `${timeMs} ms`;
}

// 1. GET
async function sendGet() {
    const limit = document.getElementById('get-limit').value || 3;
    const preview = document.getElementById('res-preview');
    const jsonBox = document.getElementById('res-json');

    preview.innerHTML = '<p class="text-slate-400 text-xs">Mengirim request GET...</p>';
    const t0 = performance.now();

    try {
        const res = await fetch(`${BASE_URL}?_limit=${limit}`);
        const data = await res.json();
        const ms = Math.round(performance.now() - t0);

        updateResponseHeader(`${res.status} OK`, ms);
        preview.innerHTML = `
            <div class="p-3 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-200 text-xs">
                Berhasil mengambil <strong>${data.length}</strong> data postingan dari server.
            </div>
        `;
        jsonBox.textContent = JSON.stringify(data, null, 2);
    } catch (err) {
        updateResponseHeader('ERROR', 0, true);
        preview.innerHTML = `<p class="text-rose-400 text-xs">Gagal: ${err.message}</p>`;
    }
}

// 2. POST
async function sendPost(e) {
    e.preventDefault();
    const title = document.getElementById('post-title').value;
    const userId = Number(document.getElementById('post-userId').value);
    const body = document.getElementById('post-body').value;
    const preview = document.getElementById('res-preview');
    const jsonBox = document.getElementById('res-json');

    preview.innerHTML = '<p class="text-slate-400 text-xs">Mengirim request POST...</p>';
    const t0 = performance.now();

    try {
        const res = await fetch(BASE_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=UTF-8' },
            body: JSON.stringify({ title, body, userId })
        });
        const data = await res.json();
        const ms = Math.round(performance.now() - t0);

        updateResponseHeader(`${res.status} Created`, ms);
        preview.innerHTML = `
            <div class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 text-xs">
                Postingan <strong>"${data.title}"</strong> berhasil dibuat dengan ID <strong>${data.id}</strong>.
            </div>
        `;
        jsonBox.textContent = JSON.stringify(data, null, 2);
    } catch (err) {
        updateResponseHeader('ERROR', 0, true);
        preview.innerHTML = `<p class="text-rose-400 text-xs">Gagal: ${err.message}</p>`;
    }
}

// 3. PUT
async function sendPut(e) {
    e.preventDefault();
    const id = Number(document.getElementById('put-id').value);
    const userId = Number(document.getElementById('put-userId').value);
    const title = document.getElementById('put-title').value;
    const body = document.getElementById('put-body').value;
    const preview = document.getElementById('res-preview');
    const jsonBox = document.getElementById('res-json');

    preview.innerHTML = '<p class="text-slate-400 text-xs">Mengirim request PUT...</p>';
    const t0 = performance.now();

    try {
        const res = await fetch(`${BASE_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json; charset=UTF-8' },
            body: JSON.stringify({ id, title, body, userId })
        });
        const data = await res.json();
        const ms = Math.round(performance.now() - t0);

        updateResponseHeader(`${res.status} OK`, ms);
        preview.innerHTML = `
            <div class="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs">
                Postingan ID <strong>${data.id}</strong> berhasil diperbarui menjadi <strong>"${data.title}"</strong>.
            </div>
        `;
        jsonBox.textContent = JSON.stringify(data, null, 2);
    } catch (err) {
        updateResponseHeader('ERROR', 0, true);
        preview.innerHTML = `<p class="text-rose-400 text-xs">Gagal: ${err.message}</p>`;
    }
}

// 4. DELETE
async function sendDelete(e) {
    e.preventDefault();
    const id = Number(document.getElementById('delete-id').value);
    const preview = document.getElementById('res-preview');
    const jsonBox = document.getElementById('res-json');

    preview.innerHTML = '<p class="text-slate-400 text-xs">Mengirim request DELETE...</p>';
    const t0 = performance.now();

    try {
        const res = await fetch(`${BASE_URL}/${id}`, { method: 'DELETE' });
        const ms = Math.round(performance.now() - t0);

        updateResponseHeader(`${res.status} OK`, ms);
        preview.innerHTML = `
            <div class="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-200 text-xs">
                Permintaan hapus untuk postingan ID <strong>${id}</strong> berhasil dikirim.
            </div>
        `;
        jsonBox.textContent = JSON.stringify({ deleted: true, id, status: res.status }, null, 2);
    } catch (err) {
        updateResponseHeader('ERROR', 0, true);
        preview.innerHTML = `<p class="text-rose-400 text-xs">Gagal: ${err.message}</p>`;
    }
}
