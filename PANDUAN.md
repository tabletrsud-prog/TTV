# Panduan: Google Sheet di akun baru → aplikasi TTV IGD di GitHub Pages

Isi folder ini:

| File | Fungsi |
|---|---|
| `config.js` | **Satu-satunya file yang perlu diisi**: alamat Apps Script (/exec) dari akun baru |
| `index.html` | Tampilan aplikasi (versi terbaru, sama dengan file **index** di Apps Script) |
| `manifest.webmanifest` | Nama, ikon & warna aplikasi saat di-install |
| `sw.js` | Menyimpan tampilan di HP agar cepat dibuka (data pasien **tidak** disimpan di HP) |
| `icons/` | Logo RSUD untuk layar utama HP & laptop |

---

## BAGIAN 1 — Siapkan Apps Script di akun Google yang baru

Saat Google Sheet disalin ke akun lain, **kode** Apps Script ikut tersalin, tetapi
**API key (Script properties), jadwal otomatis, dan deployment TIDAK ikut**. Semuanya diatur ulang sekali:

### 1. Perbarui kode (disarankan)
Buka Sheet di akun baru → **Ekstensi → Apps Script**.
- File **index**: ganti isinya dengan `index.html` dari paket ini (versi terbaru).
- **Code.gs**, **Scan.gs**, **Hapus.gs**: sudah versi terbaru, tidak perlu diganti.

### 2. Isi Script properties
**⚙ Project Settings → Script properties → Add script property**, isi sama seperti di akun lama:

| Property | Isi |
|---|---|
| `GEMINI_API_KEYS` | key Google AI Studio (boleh beberapa, pisah koma) |
| `GROQ_API_KEY` | key Groq (jika ada) |
| `OPENROUTER_API_KEY` | key OpenRouter (jika ada) |
| `CLOUDFLARE_ACCOUNT_ID` + `CLOUDFLARE_API_TOKEN` | Cloudflare Workers AI (jika ada) |
| `AIHUBMIX_API_KEY` | AIHubMix (jika ada) |
| `ALERT_EMAIL` | email penerima peringatan mingguan (opsional) |

> Lebih aman membuat **API key baru** untuk akun baru daripada menyalin key lama.

### 3. Deploy sebagai Web app
1. **Deploy → New deployment** → ikon ⚙ → pilih **Web app**.
2. **Execute as:** *Me* (akun baru) · **Who has access:** *Anyone*.
3. Klik **Deploy** → **Authorize access** → pilih akun baru → *Advanced* → *Go to … (unsafe)* → **Allow**.
4. **Salin "Web app URL"** (berakhiran `/exec`). Alamat ini dipakai di Bagian 2.

Selanjutnya setiap ada perubahan kode: **Deploy → Manage deployments → ✎ Edit → Version: New version → Deploy**
(jangan *New deployment*, supaya alamat /exec tetap sama).

### 4. Pasang jadwal otomatis (sekali)
Di editor Apps Script, pilih fungsi lalu klik **▶ Run**:
1. `testSemuaAI` → cek semua AI di *Execution log*.
2. `pasangJadwalMingguan` → cek AI otomatis tiap Senin + email bila ada masalah.
3. `pasangHapusOtomatis` → hapus data lebih dari 7 hari tiap pukul 01.00 WIB.

---

## BAGIAN 2 — Pasang di GitHub Pages

### 1. Akun & repository
1. **github.com → Sign up** (bisa memakai email akun baru).
2. **+ → New repository** → nama `ttv-igd` → **Public** → **Create repository**.

### 2. Isi `config.js`
Sebelum mengunggah, buka `config.js` dengan editor teks (atau edit langsung di GitHub setelah diunggah), ganti:
```
window.TTV_URL = "TEMPEL_ALAMAT_EXEC_DI_SINI";
```
menjadi alamat dari Bagian 1 langkah 3, contoh:
```
window.TTV_URL = "https://script.google.com/macros/s/AKfycb.................../exec";
```
Tanda kutip tetap ada. Bila belum diisi, aplikasi menampilkan pesan *"Alamat Apps Script belum diisi"*.

### 3. Unggah file
1. Di repository: **Add file → Upload files**.
2. Seret **semua isi** folder `ttv-igd` (config.js, index.html, manifest.webmanifest, sw.js, PANDUAN.md, dan folder **icons**).
3. **Commit changes**.

### 4. Aktifkan Pages
**Settings → Pages → Source:** *Deploy from a branch* · **Branch:** `main` · `/ (root)` → **Save**.
Tunggu 1–2 menit → alamat aplikasi: `https://NAMA-PENGGUNA.github.io/ttv-igd/`

### 5. Cek
Buka alamat tersebut → di header harus muncul **"Siap & sinkron ✔"** dan riwayat dari Sheet akun baru tampil.
Simpan satu data uji → pastikan masuk ke Sheet akun baru → hapus lagi data uji.

---

## BAGIAN 3 — Install di HP & laptop

- **Android (Chrome):** buka alamat → tombol **⬇** di header, atau **⋮ → Instal aplikasi**.
- **iPhone (Safari):** **Bagikan → Tambahkan ke Layar Utama**.
- **Laptop (Chrome/Edge):** tombol **⬇** di header atau ikon **Instal** di bilah alamat.

Izinkan **kamera** saat pertama memakai *Scan kamera*.

---

## Saat ada pembaruan

| Yang berubah | Yang dilakukan |
|---|---|
| `index.html` | Unggah ke GitHub (timpa) **dan** naikkan `VERSI` di `sw.js` (`ttv-igd-v2` → `v3` → …). Boleh juga ganti file **index** di Apps Script lalu *New version*. |
| Alamat /exec berubah | Edit `config.js` di GitHub + naikkan `VERSI` di `sw.js`. |
| `Code.gs` / `Scan.gs` / `Hapus.gs` | Apps Script → **Manage deployments → Edit → New version**. |

## Catatan
- Akun lama & Google Sites lama **tidak terpengaruh**; keduanya tetap memakai Sheet akun lama.
  Agar semua petugas memakai data yang sama, arahkan semua orang ke alamat GitHub Pages yang baru.
- Kunci API & data pasien tidak ada di GitHub — tetap di Script properties & Google Sheet akun baru.
