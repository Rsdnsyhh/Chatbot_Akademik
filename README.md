# Retro-OS Chatbot Akademik

Chatbot layanan akademik bergaya **Windows 95 / Retro-OS** untuk Program Studi Informatika, Fakultas Teknik, Universitas Mulawarman. Mahasiswa bertanya dengan bahasa sehari-hari, dan chatbot menjawab **hanya dari dokumen akademik resmi** yang dikelola admin, lengkap dengan nama dokumen sumbernya.

> Status: prototipe. Chatbot memakai pencarian dokumen (bukan AI generatif/LLM), tetapi sudah bisa disambungkan ke backend LLM (lihat [Menyambungkan ke backend LLM](#menyambungkan-ke-backend-llm)).

---

## Daftar Isi

1. [Tentang aplikasi](#tentang-aplikasi)
2. [Fitur](#fitur)
3. [Cara pakai](#cara-pakai)
4. [Cara kerja chatbot](#cara-kerja-chatbot)
5. [Menjalankan di komputer](#menjalankan-di-komputer)
6. [Menyiapkan Firebase](#menyiapkan-firebase-untuk-pemilik-project)
7. [Struktur folder](#struktur-folder)
8. [Data dan keamanan](#data-dan-keamanan)
9. [Menyambungkan ke backend LLM](#menyambungkan-ke-backend-llm)
10. [Keterbatasan](#keterbatasan)
11. [Pemecahan masalah](#pemecahan-masalah)
12. [Pengembangan](#pengembangan)

---

## Tentang aplikasi

Pertanyaan yang sama sering muncul setiap semester: cara mengisi KRS, mengajukan cuti, meminta surat keterangan aktif, jadwal pembayaran UKT, dan seterusnya. Aplikasi ini menjawabnya secara otomatis, 24 jam, dari dokumen resmi.

**Prinsip utama**

- **Berbasis dokumen resmi.** Jawaban tidak dikarang. Jika tidak ada di dokumen, bot mengaku tidak tahu.
- **Sumber selalu ditampilkan.** Setiap jawaban menyebut nama dokumen dan tanggal berlakunya.
- **Admin menjaga isi.** Pertanyaan yang tidak terjawab dicatat, lalu admin menambah dokumennya.
- **Privasi.** Bot tidak mengakses data pribadi seperti nilai, IPK, atau tagihan.

**Teknologi:** HTML, CSS, dan JavaScript murni di sisi klien (tanpa build, tanpa server sendiri). **Firebase Authentication** untuk login dan **Cloud Firestore** untuk database.

---

## Fitur

### Mahasiswa

| Menu           | Fungsi                                                                        |
| -------------- | ----------------------------------------------------------------------------- |
| **Beranda**    | Sapaan, statistik pribadi, topik populer, dan pertanyaan terakhir             |
| **Chatbot**    | Tanya jawab dengan tombol saran topik, tombol Salin, dan kartu sumber dokumen |
| **Dokumen**    | Cari dan telusuri dokumen akademik aktif per kategori                         |
| **Panduan**    | Cara memakai dan etika penggunaan                                             |
| **Pengaturan** | Efek scanline CRT, animasi mengetik, tampilkan sumber                         |
| **Sampah**     | Hapus riwayat chat di browser                                                 |

### Admin

| Menu          | Fungsi                                                                                                |
| ------------- | ----------------------------------------------------------------------------------------------------- |
| **Ringkasan** | Statistik, grafik pertanyaan 7 hari terakhir, kualitas jawaban, dan daftar yang perlu ditindaklanjuti |
| **Dokumen**   | Tambah, ubah, hapus, serta aktifkan/nonaktifkan dokumen sumber jawaban                                |
| **Log**       | Semua pertanyaan mahasiswa, filter _Belum terjawab_, ekspor CSV                                       |
| **Mahasiswa** | Buat dan hapus akun mahasiswa                                                                         |

### Chatbot

- Memahami bahasa sehari-hari, singkatan, dan salah ketik (misalnya "gimana cara bikin krs?" atau "pembayran ukt").
- Memahami sinonim istilah kampus (misalnya "skripsi" sama dengan "tugas akhir", "doswal" sama dengan "dosen wali").
- Obrolan ringan: sapaan, terima kasih, "kamu siapa", "kamu bisa apa", jam dan tanggal.
- Mengingat topik terakhir, jadi bisa lanjut dengan "lanjut", "terus syaratnya?", dan sejenisnya.
- Bertanya balik dengan pilihan topik bila belum yakin, bukan menebak.
- Menolak sopan pertanyaan data pribadi dan topik di luar layanan akademik.

---

## Cara pakai

### Sebagai mahasiswa

1. Buka aplikasi, pilih tab **Mahasiswa**.
2. Login dengan **NIM** (8–12 digit) dan **password** dari admin. Mahasiswa tidak bisa mendaftar sendiri.
3. Buka menu **Chatbot**, lalu ketik pertanyaan atau klik topik cepat.
4. Baca jawabannya. Nama dokumen sumber tampil di bawah jawaban.
5. Jika bot belum paham, klik salah satu tombol saran topik, atau tulis ulang dengan kata lain.

**Contoh pertanyaan**

```
Bagaimana cara mengisi KRS?
gimana cara cuti kuliah?
kapan bayar ukt
syarat skripsi apa aja?
jam buka akademik
```

**Lanjutan percakapan**

```
Kamu     : cara mengisi krs
Kamu     : siapa yang menyetujui?
Kamu     : lanjut
```

**Yang tidak bisa dijawab bot:** nilai, IPK, tagihan pribadi, reset password, dan topik di luar akademik. Untuk itu hubungi bagian akademik.

### Sebagai admin

1. Pilih tab **Admin**, lalu login dengan **email** dan **password** admin.
2. **Menambah dokumen:** menu **Dokumen**, klik **+ Dokumen baru**, isi judul, kategori, tanggal berlaku, dan isi (pisahkan paragraf dengan baris kosong), lalu **Simpan**.
3. **Menindaklanjuti pertanyaan yang tidak terjawab:** buka **Ringkasan** atau **Log**, filter _Belum terjawab_, lalu klik **+ Dokumen** untuk langsung membuat dokumen dari pertanyaan tersebut.
4. **Menambah mahasiswa:** menu **Mahasiswa**, isi NIM, nama, dan password (minimal 6 karakter), lalu **Tambah**.
5. **Mengekspor log:** menu **Log**, klik **Ekspor CSV**.

**Tips menulis dokumen agar mudah dijawab bot**

- Satu paragraf membahas satu hal (paragraf pendek lebih akurat).
- Gunakan istilah yang dipakai mahasiswa, dan sebut nama topiknya di judul.
- Tulis syarat, langkah, dan batas waktu secara eksplisit.
- Nonaktifkan dokumen yang sudah kedaluwarsa, jangan dihapus.

---

## Cara kerja chatbot

```
Pertanyaan mahasiswa
   │
   ▼
1. Normalisasi         huruf kecil, buang simbol, ubah bahasa gaul dan sinonim
   │
   ▼
2. Obrolan ringan?     sapaan, terima kasih, "kamu siapa", dst. (tidak dicatat di log)
   │
   ▼
3. Data pribadi?       nilai, IPK, tagihan, reset password -> ditolak sopan
   │
   ▼
4. Cari di dokumen     skor kecocokan per paragraf, toleransi salah ketik,
   │                   utamakan topik terakhir untuk pertanyaan lanjutan
   ▼
5. Hasil
      yakin       -> jawaban + sumber + saran topik terkait
      ragu        -> "Apakah maksud Anda…?" + pilihan topik
      tidak ada   -> mengaku tidak tahu, dicatat sebagai "Belum terjawab"
      di luar     -> diarahkan kembali ke topik akademik
```

**Status pertanyaan di log admin:** Terjawab, Belum terjawab, Di luar lingkup, dan Error sistem. Obrolan ringan tidak dicatat.

**Menyesuaikan istilah kampus:** tambahkan padanan kata di `assets/js/chatbot.js`, pada daftar `syn` (frasa menjadi istilah dokumen) dan `slang` (singkatan menjadi kata baku).

---

## Menjalankan di komputer

Aplikasi **harus dibuka lewat server lokal** (atau GitHub Pages). Membuka `index.html` dengan klik dua kali tidak didukung karena SDK Firebase dimuat sebagai module. **Koneksi internet wajib** (Firebase dan Google Fonts).

**Cara 1: VS Code + Live Server**

1. Buka folder proyek di VS Code (File > Open Folder).
2. Pasang ekstensi **Live Server**.
3. Klik kanan `index.html` > **Open with Live Server** (biasanya `http://127.0.0.1:5500`).

**Cara 2: Python**

```bash
python -m http.server 8000
```

Lalu buka `http://localhost:8000`.

> Jangan klik tombol ▷ (Run Code) milik ekstensi Code Runner. Itu bukan untuk HTML.

**Akun:** repo ini **tidak menyertakan akun demo**. Akun mahasiswa dibuat oleh admin lewat menu **Mahasiswa**. Akun admin ditambahkan manual lewat Firebase Console (lihat bawah).

---

## Menyiapkan Firebase (untuk pemilik project)

Dilakukan sekali saja.

1. Buat project di [console.firebase.google.com](https://console.firebase.google.com), tambahkan **Web app**, lalu salin `firebaseConfig` ke `assets/js/config.js` (bagian `FIREBASE`).
2. **Authentication** > Sign-in method > aktifkan **Email/Password**.
3. **Firestore Database** > Create database.
4. Isi data awal: buat halaman seed sementara yang membuat akun dan dokumen dari `data/seed.js` (akun awal diisi pada `SEED.users`). Jalankan sekali, lalu **hapus** halaman itu dan kosongkan `SEED.users`.
5. **Pasang Security Rules** (Firestore > tab **Rules** > Publish) sesuai ketentuan di bagian [Data dan keamanan](#data-dan-keamanan). **Tanpa langkah ini database terbuka untuk siapa pun.**
6. Kerja bersama: tambahkan anggota tim sebagai **Editor** (Firebase Console > Project settings > Users and permissions) dan sebagai Collaborator di GitHub.

Anggota tim cukup meng-clone repo dan membuka lewat Live Server. Konfigurasi Firebase sudah ada di `config.js`, jadi semua orang memakai database yang sama.

### Menambah admin

1. Firebase Console > Authentication > Users > **Add user** (email dan password yang kuat).
2. Salin **User UID** akun tersebut.
3. Firestore > koleksi `users` > **Add document** dengan Document ID = UID tadi, dan field string berikut:

| Field  | Isi                       |
| ------ | ------------------------- |
| `id`   | email admin (huruf kecil) |
| `role` | `admin`                   |
| `name` | nama admin                |

> Di balik layar, NIM mahasiswa diubah menjadi email internal `NIM@unmul.local` untuk Firebase Authentication. Tampilan login tidak berubah.

---

## Struktur folder

```
├─ index.html              Halaman login (tab Mahasiswa / Admin)
├─ student/dashboard.html  Dashboard mahasiswa
├─ admin/dashboard.html    Dashboard admin
├─ data/seed.js            Saran pertanyaan dan dokumen contoh (bahan seed awal)
├─ assets/
│  ├─ css/                 base.css · components.css · desktop.css
│  └─ js/
│     ├─ errors.js         Penanganan error global (dimuat pertama)
│     ├─ config.js         Pengaturan (USE_API, API_URL, config Firebase)
│     ├─ icons.js          Ikon pixel (SVG inline)
│     ├─ store.js          Cache + sinkronisasi Firestore, localStorage untuk data lokal
│     ├─ auth.js           Login Firebase Auth, sesi, penjagaan halaman
│     ├─ ui.js             Toast, modal, shell dashboard, pengaturan
│     ├─ chatbot.js        Mesin jawaban chatbot
│     └─ login.js · student.js · admin.js   Logika tiap halaman
└─ .vscode/                Rekomendasi Live Server dan task server Python
```

---

## Data dan keamanan

### Di mana data disimpan

| Data                                           | Lokasi                  | Dibagi ke semua pengguna                       |
| ---------------------------------------------- | ----------------------- | ---------------------------------------------- |
| Profil akun (`users`)                          | Firestore               | Admin melihat semua, mahasiswa hanya profilnya |
| Dokumen akademik (`docs`)                      | Firestore               | Semua boleh baca, hanya admin yang mengubah    |
| Log pertanyaan (`logs`)                        | Firestore               | Admin melihat semua, mahasiswa hanya miliknya  |
| Password                                       | Firebase Authentication | Tidak (tidak bisa dibaca siapa pun)            |
| Riwayat chat, pengaturan, hitungan gagal login | `localStorage` browser  | Tidak (per browser)                            |

### Ketentuan Security Rules

`firebaseConfig` di `config.js` memang publik. **Keamanan sepenuhnya bergantung pada Security Rules.** Pastikan rules menjamin:

- Hanya pengguna yang login yang bisa membaca data.
- `docs`: semua pengguna login boleh membaca, **hanya admin** yang boleh menulis.
- `users`: admin boleh membaca semua. Mahasiswa hanya boleh membaca profilnya sendiri dan **tidak boleh menulis** (supaya tidak bisa mengubah `role` menjadi admin).
- `logs`: mahasiswa hanya boleh membuat log dengan `uid` miliknya dan membaca log miliknya. Admin boleh membaca semua.

### Praktik yang diterapkan

- Password dikelola Firebase Authentication, tidak disimpan di kode atau database aplikasi.
- Batas 5 percobaan login gagal (kunci 30 detik) dan sesi habis setelah 8 jam, sebagai lapisan tambahan di sisi klien. Firebase juga membatasi percobaan login berulang.
- Semua teks dari pengguna dan dokumen di-escape sebelum ditampilkan (anti XSS). Ekspor CSV aman dari injeksi rumus Excel.
- Obrolan ringan (sapaan dan sejenisnya) tidak dicatat di log.

### Yang perlu dilakukan pemilik project

- Batasi **API key** hanya untuk domain aplikasi (Google Cloud Console > Credentials > HTTP referrers).
- Aktifkan _Email enumeration protection_ di Firebase Authentication.
- Jangan menaruh password, file service account, atau kunci rahasia lain di repo.
- Karena pertanyaan mahasiswa tersimpan beserta nama dan NIM, sampaikan hal ini kepada pengguna (sudah disebut di pesan sambutan chatbot).

---

## Menyambungkan ke backend LLM

Secara bawaan chatbot memakai mesin lokal. Untuk memakai backend RAG/LLM sendiri, ubah `assets/js/config.js`:

```js
USE_API: true,
API_URL: 'https://alamat-backend-anda/api/chat',
```

Chatbot akan mengirim:

```json
POST {API_URL}
{ "question": "…", "nim": "2409106025" }
```

dan mengharapkan balasan:

```json
{
  "answer": "…",
  "sources": [{ "title": "Pengisian KRS", "date": "2026-08-01" }]
}
```

Jika API gagal atau lebih lambat dari 8 detik, chatbot otomatis kembali memakai mesin lokal.

> Jangan menaruh kunci API LLM di kode klien. Simpan di backend.

---

## Keterbatasan

- Chatbot adalah pencarian dokumen. Ia tidak "berpikir" dan tidak bisa menjawab hal yang tidak ada di dokumen. Kualitas jawaban bergantung pada kelengkapan dokumen.
- Menghapus mahasiswa di dashboard hanya menghapus **profilnya** di Firestore. Akun di Firebase Authentication tetap ada, sehingga NIM yang sama tidak bisa dibuat ulang dengan password berbeda sampai akun lama dihapus manual di Firebase Console.
- Riwayat chat tersimpan di browser masing-masing, tidak ikut berpindah perangkat.
- Tombol **Bersihkan data lokal** di Ringkasan admin hanya membersihkan pengaturan dan riwayat chat di browser itu, bukan data di database.
- Seluruh dokumen dan log dimuat sekaligus saat login. Untuk data yang sangat banyak perlu pembatasan (paginasi).

---

## Pemecahan masalah

| Masalah                                                       | Penyebab dan solusi                                                                          |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Halaman kosong atau muncul "Berkas gagal dimuat"              | Aplikasi dibuka dengan klik dua kali. Buka lewat Live Server atau `python -m http.server`.   |
| "Tidak dapat terhubung ke database" saat login                | Periksa koneksi internet dan `firebaseConfig` di `config.js`.                                |
| "NIM atau password salah" padahal benar                       | Akun belum dibuat admin, atau profilnya tidak ada di koleksi `users`.                        |
| Muncul toast "Gagal menyimpan ke database: permission-denied" | Security Rules menolak tulisan. Periksa rules dan peran akun.                                |
| "Akun NIM ini sudah ada di Firebase dengan password lain"     | Hapus akun lama di Firebase Console > Authentication, lalu tambahkan ulang.                  |
| Bot selalu menjawab "belum menemukan informasi"               | Belum ada dokumen aktif, atau isinya belum membahas topik itu. Tambah atau aktifkan dokumen. |
| Pesan sambutan lama masih tampil                              | Riwayat chat tersimpan di browser. Klik **Sampah** untuk menghapusnya.                       |
| Terjadi kesalahan lain                                        | Buka Console browser (F12) dan lihat pesan error-nya.                                        |

---

## Pengembangan

**Menambah menu/jendela baru:** tambahkan fungsi render dan satu entri pada daftar `apps` di `student.js` atau `admin.js`. Ikon dan menu menyesuaikan otomatis.

**Menambah istilah yang dipahami chatbot:** edit `syn` dan `slang` di `assets/js/chatbot.js`.

**Mengatur kepekaan chatbot:** di fungsi `ask()` pada `chatbot.js`, `CONF` adalah batas yakin menjawab dan `BORDER` adalah batas bertanya balik. Naikkan `CONF` bila bot terlalu sering menjawab salah, turunkan bila terlalu sering menolak.

**Penanganan error:** error tak terduga tampil sebagai toast tanpa membuat halaman macet, file yang gagal dimuat memunculkan layar peringatan, dan gangguan koneksi database ditampilkan dengan pesan khusus.
