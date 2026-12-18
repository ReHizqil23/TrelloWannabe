# Trello Wannabe

Trello Wannabe adalah aplikasi web manajemen tugas dan proyek bergaya Kanban Board yang terinspirasi dari Trello. Aplikasi ini mendukung kolaborasi tim dengan role Admin/Member, pembatasan akses per board, alur tugas dengan assignee dan reviewer, goals dengan progres otomatis, dokumentasi bergaya Notion, papan catatan (whiteboards), komentar, dan lampiran file.

## Tech Stack

**Frontend**
- React 18 + Vite
- Tailwind CSS v4
- Shadcn UI (Radix UI)
- React Router
- react-hook-form + Zod
- Sonner (toast)

**Backend**
- Node.js + Express
- PostgreSQL (`pg`)
- JSON Web Token (`jsonwebtoken`) + `bcryptjs`
- Zod (validasi request)
- `multer` (upload lampiran, maks 20MB)
- `express-rate-limit` (rate limit login)
- `cors`, `dotenv`

**Database**
- PostgreSQL (skema 3NF dengan tabel relasi dan pivot)

**Tools**
- Git & GitHub, DBeaver, VS Code

## Fitur

### Autentikasi dan Role
- Login berbasis JWT (`Bearer` token).
- Registrasi publik ditutup (`POST /api/auth/register` selalu 403); akun dibuat oleh Admin atau lewat script seed.
- Role `Admin` dan `Member`. Middleware `verifyToken` memverifikasi JWT lalu membaca role terbaru dari database, sehingga promote/demote langsung berlaku tanpa login ulang.
- Admin dapat menambah member dan mengubah role di halaman Team (tidak bisa men-demote Admin terakhir).

### Board dan Kanban
- Board (workspace) dengan pembatasan akses: user hanya melihat board miliknya atau board tempat ia terdaftar di `board_members`.
- Pembuatan board hanya oleh Admin; backend otomatis membuat tiga kolom default (Issues, Review, Ready) dan mendaftarkan owner sebagai member.
- Kanban Board responsif: tiga kolom horizontal di desktop (≥1280px), tersusun vertikal di mobile.
- Task baru hanya dibuat di kolom pertama; perpindahan ke kolom lain dilakukan lewat dropdown pindah kolom pada kartu.
- Detail task: judul, deskripsi, prioritas (Low/Medium/High), goal terkait, assignee, reviewer.
- Avatar assignee dan reviewer tampil di kartu (reviewer diberi ring ungu).
- Hapus task memakai modal konfirmasi.

### Goals
- Goals dengan tenggat.
- Progress dihitung otomatis dari persentase task berstatus `Ready` terhadap total task yang terkait goal (query `LEFT JOIN tasks` + `columns`, `COUNT(CASE WHEN)`). Tidak disimpan di tabel goals sehingga selalu sinkron.

### Docs
- Editor dokumen (konten panjang) dalam modal editor, disimpan di kolom `content`.
- Manajemen Space dan Folder dinamis dari database (Admin bisa menambah dan menghapus lewat Sidebar).
- Filter dokumen berdasarkan folder lewat route `/docs/:folderName`.
- Dokumen yang foldernya dihapus tidak ikut terhapus (`ON DELETE SET NULL`).

### Whiteboards
- Sticky notes dengan warna dan kemiringan acak, disimpan ke database.

### Team
- Daftar anggota tim dikelompokkan berdasarkan divisi.
- Admin: dialog tambah member (nama, email, password, divisi) dan select role per kartu untuk promote/demote.

### Komentar
- Komentar per tugas di modal detail, lengkap dengan nama, avatar, dan timestamp.
- Hapus komentar oleh pemilik atau Admin.

### Lampiran
- Upload file pada tugas (maks 20MB; MIME diizinkan: PDF, JPG, PNG, WEBP, ZIP, DOCX, XLSX).
- File fisik disimpan di `backend/public/uploads/`; metadata (nama, URL, uploader) disimpan di tabel `attachments`.
- Hapus lampiran oleh pemilik atau Admin; file di disk ikut dihapus.

### Keamanan dan Validasi
- Validasi request body dengan Zod di backend (`validate(schema)` mengembalikan 400 beserta detail error).
- Validasi form frontend dengan react-hook-form + Zod resolver.
- Rate limit login: 10 percobaan per 15 menit per IP.
- CORS origin spesifik melalui env `CORS_ORIGIN`.
- `X-Powered-By` dinonaktifkan dan body JSON dibatasi 2MB.

## Struktur Proyek

```text
.
├── backend/
│   ├── db.js
│   ├── index.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── boardAccess.js
│   │   └── validate.js
│   ├── routes/
│   │   ├── attachments.js
│   │   ├── auth.js
│   │   ├── boards.js
│   │   ├── columns.js
│   │   ├── comments.js
│   │   ├── docs.js
│   │   ├── folders.js
│   │   ├── goals.js
│   │   ├── tasks.js
│   │   ├── team.js
│   │   └── whiteboards.js
│   ├── schemas/
│   │   └── index.js
│   ├── scripts/
│   │   └── seedAdmin.js
│   ├── public/
│   │   └── uploads/
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── components.json
│   ├── jsconfig.json
│   ├── eslint.config.js
│   ├── package.json
│   ├── package-lock.json
│   ├── public/
│   │   └── assets/
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── index.css
│       ├── components/
│       │   ├── Layout.jsx
│       │   ├── Sidebar.jsx
│       │   ├── ProtectedRoute.jsx
│       │   ├── HomeRedirect.jsx
│       │   ├── ConfirmModal.jsx
│       │   ├── Toast.jsx
│       │   └── ui/
│       ├── context/
│       │   └── AuthContext.jsx
│       ├── hooks/
│       │   ├── useAuth.js
│       │   ├── useFetch.js
│       │   ├── useBoard.js
│       │   └── useAction.js
│       ├── lib/
│       │   └── api.js
│       └── pages/
│           ├── LandingPage.jsx
│           ├── LoginPage.jsx
│           ├── TasksPage.jsx
│           ├── BoardPage.jsx
│           ├── DashboardsPage.jsx
│           ├── DocsPage.jsx
│           ├── ChatPage.jsx
│           ├── GoalsPage.jsx
│           ├── WhiteboardsPage.jsx
│           └── TeamPage.jsx
│
└── readme.md
```

Keterangan singkat:
- `backend/.env` tidak ditampilkan di tree karena tidak di-commit.
- `frontend/src/assets`, `frontend/src/data`, dan `frontend/src/App.css` adalah sisa template/dummy dan tidak dipakai lagi; boleh dihapus.

## Prasyarat

- Node.js LTS dan npm
- PostgreSQL (service berjalan)
- Git

## Menjalankan Proyek

### 1. Clone dan install dependency

```bash
git clone <url-repo>
cd <nama-folder-repo>

cd backend && npm install
cd ../frontend && npm install
```

### 2. Siapkan database PostgreSQL

Buat user dan database:

```sql
CREATE USER qilapp WITH PASSWORD 'qilapp123';
ALTER USER qilapp WITH SUPERUSER;
CREATE DATABASE trello_wannabe_db OWNER qilapp;
```

Buat tabel-tabel berikut di database `trello_wannabe_db` (lewat DBeaver atau `psql -U qilapp -d trello_wannabe_db -f schema.sql` jika kamu menyertakan dump skema):

- `users`: id, name, email unique, password, role, division, avatar, created_at
- `boards`: id, name, owner_id ke users
- `board_members`: board_id dan user_id sebagai primary key
- `columns`: id, board_id ke boards, name, position
- `tasks`: id, column_id ke columns, title, description, priority, due_date, goal_id ke goals, assignee_id ke users, reviewer_id ke users, created_at
- `goals`: id, title, due_date, color, created_at
- `docs`: id, title, content, folder_id ke folders, updated_at
- `folders`: id, name, type (`space` atau `folder`), created_by ke users, created_at, unique (name, type)
- `whiteboards`: id, text, color, rotate, created_at
- `comments`: id, task_id ke tasks, user_id ke users, content, created_at
- `attachments`: id, task_id ke tasks, file_name, file_url, uploaded_by ke users, uploaded_at

Catatan: kolom `tasks.assignee_id`, `tasks.reviewer_id`, dan `attachments.uploaded_by` ditambahkan lewat migrasi `ALTER TABLE`. Jika kamu punya dump SQL dari DBeaver, cukup restore dump tersebut ke database baru.

### 3. Konfigurasi backend `.env`

Buat file `backend/.env`:

```env
DB_USER=qilapp
DB_PASSWORD=qilapp123
DB_HOST=localhost
DB_PORT=5432
DB_NAME=trello_wannabe_db
JWT_SECRET=ganti_dengan_string_panjang_acak
CORS_ORIGIN=http://localhost:5173
```

### 4. Seed Admin

Registrasi publik ditutup, jadi Admin pertama dibuat lewat script:

```bash
cd backend
node scripts/seedAdmin.js admin@kampus.ac.id rahasia123 "Admin Utama"
```

Script bersifat idempotent: jika email sudah ada, password di-reset dan role dipaksa menjadi `Admin`. Jalankan ulang script ini kapan pun untuk reset password Admin.

### 5. Jalankan backend

```bash
cd backend
node index.js
```

Akan muncul `Database connected successfully` dan `server run on http://localhost:5000`.

### 6. Jalankan frontend

```bash
cd frontend
npm run dev
```

Buka `http://localhost:5173`.

## Akun Demo

- Admin: `admin@kampus.ac.id` / `rahasia123` (sesuai argumen seed di atas, boleh diubah)

Member dibuat melalui halaman Team setelah login sebagai Admin.

## Catatan Arsitektur

- Autentikasi: JWT berisi `{ id, role }`. `verifyToken` memverifikasi signature lalu membaca role terbaru dari tabel `users` agar perubahan role langsung berlaku.
- Akses board: dicek oleh `middleware/boardAccess.js` (`userHasBoardAccess`, `boardMemberFromParam`) pada route board, column, dan task. Frontend juga menyembunyikan tombol yang tidak relevan, tetapi backend tetap menolak dengan 403.
- Progress goal: dihitung real-time di query `GET /api/goals` dengan `LEFT JOIN tasks` dan `LEFT JOIN columns`, `COUNT(CASE WHEN columns.name = 'Ready' THEN 1 END)` dibagi total task.
- Pindah kolom: `PUT /api/tasks/:id` dengan `{ column_id }`; backend memvalidasi kolom tujuan berada di board yang sama.
- Assignee dan Reviewer: disimpan di `tasks.assignee_id` dan `tasks.reviewer_id` (single-assign). Tabel pivot `task_assignees` masih ada di skema tetapi belum dipakai.
- Lampiran: `multer` menyimpan file ke `backend/public/uploads` dengan nama unik; database menyimpan `file_url` relatif (`/uploads/...`). Folder statis di-serve lewat `express.static`.
- Validasi: skema Zod bersama di `backend/schemas/index.js`; middleware `validate(schema)` mengembalikan `{ message, errors }`.

## Keamanan dan Keterbatasan

- Token JWT disimpan di `localStorage` (cocok untuk prototipe). Untuk produksi: pindahkan ke HttpOnly cookie dan tambahkan refresh token.
- CORS dibatasi ke origin yang diatur lewat `CORS_ORIGIN`.
- Rate limit login 10 percobaan per 15 menit per IP.
- Upload file: validasi MIME di backend dan batas ukuran 20MB; nama file di-rename unik.
- `POST /api/auth/register` sengaja selalu 403.

## Keterbatasan dan Pengembangan Lanjutan

- `ChatPage` masih berupa UI dummy berbasis `localStorage` dan belum tersambung ke database atau WebSocket.
- Tabel `task_assignees` belum dipakai (multi-assignee); saat ini satu assignee per task.
- Belum ada refresh token, verifikasi email, atau fitur lupa password via email.
- Belum ada deployment ke lingkungan produksi.
- Fitur yang bisa ditambahkan: drag-and-drop kartu, filter "My Tasks", notifikasi, audit log.

## Lisensi

Proyek ini dibuat untuk keperluan tugas kuliah.