# VELORA — Stage 1

VELORA adalah aplikasi delivery, kurir, pickup, jasa custom, dan layanan bisnis
yang dapat disesuaikan untuk berbagai jenis usaha. Stage 1 adalah aplikasi lokal
lengkap berbasis HTML5, CSS3, Vanilla JavaScript, dan LocalStorage. Firebase,
Capacitor, serta packaging Electron belum diaktifkan.

## Fitur

### Admin

- Login demo dan proteksi halaman berbasis session LocalStorage.
- Dashboard dinamis: statistik pesanan, pelanggan, rating, dan pesanan terbaru.
- Pencarian, filter, detail, penerimaan, pembatalan, dan perubahan status pesanan.
- Manajemen pelanggan dan layanan (tambah, edit, hapus, aktif/nonaktif).
- Mode harga tetap atau berdasarkan jarak.
- Pengaturan field form bawaan dan field custom.
- Daftar rating dan pusat notifikasi.
- Branding dinamis: nama, logo, warna, kontak, alamat, dan informasi bisnis.
- Light/dark mode dan tombol reset data demo.

### Customer

- Login, registrasi, logout, session, validasi, dan simulasi lupa password.
- Dashboard mobile-first dengan layanan aktif dan pesanan terbaru.
- Alur order lengkap: pilih layanan, form dinamis, kalkulasi harga, ringkasan,
  konfirmasi, dan ID otomatis `VLR-000001`.
- Tracking timeline yang mengikuti status aktual dari admin.
- Riwayat dengan filter aktif, selesai, dan dibatalkan.
- Rating 1–5 dan ulasan untuk pesanan selesai.
- Pusat notifikasi dan profil dengan upload avatar.
- Branding dan tema yang sama dengan pengaturan admin.

## Struktur

```text
Velora/
├── admin/                 # Halaman dan JavaScript admin
├── customer/              # Halaman dan JavaScript customer
├── shared/
│   ├── firebase/          # Placeholder adapter Firebase Stage 2
│   ├── js/core.js         # Data layer LocalStorage dan abstraksi utama
│   ├── themes/            # Token tema bersama
│   └── utils/             # Currency, status, distance, validation
├── desktop/               # Persiapan Electron
├── android/               # Rencana Capacitor
├── assets/                # Logo dan ikon
├── firebase/              # Rules/index placeholder (deny-all)
├── scripts/check.js       # Pemeriksaan struktur dan sintaks JavaScript
├── index.html             # Pilihan portal customer/admin
└── package.json
```

## Menjalankan

Tidak ada dependency runtime.

```bash
cd Velora
npm start
```

Buka `http://localhost:4173`. Menjalankan melalui HTTP direkomendasikan agar
perilaku browser konsisten. Aplikasi juga dapat dibuka dari file statis pada
browser yang mengizinkan LocalStorage untuk `file://`.

## Login demo

Admin:

- Email: `admin@velora.app`
- Password: `admin123`

Customer utama:

- Email: `customer@velora.app`
- Password: `customer123`

Customer demo lain:

- `bima@velora.app` / `customer123`
- `citra@velora.app` / `customer123`

## Menguji alur order

1. Login customer dan pilih layanan.
2. Isi form, periksa estimasi harga, lalu konfirmasi.
3. Logout atau buka portal admin pada tab lain.
4. Login admin, buka **Pesanan**, lalu terima dan ubah status secara bertahap.
5. Kembali ke customer dan buka **Riwayat** untuk melihat timeline terbaru.
6. Setelah status **Selesai**, kirim rating dan ulasan.
7. Buka halaman **Rating** admin untuk melihat hasilnya.

Perubahan antar-tab otomatis memicu refresh melalui event `storage`.

## LocalStorage

Stage 1 memakai key terpisah:

- `velora_users`
- `velora_sessions`
- `velora_orders`
- `velora_services`
- `velora_settings`
- `velora_form_fields`
- `velora_ratings`
- `velora_notifications`
- `velora_theme`

Layer data ada di `shared/js/core.js`. UI memanggil fungsi abstraksi seperti
`loginUser()`, `registerUser()`, `getOrders()`, `createOrder()`,
`updateOrderStatus()`, `getServices()`, `saveService()`, `deleteService()`,
`getCustomers()`, `saveSettings()`, `submitRating()`, dan
`getNotifications()`. Implementasi fungsi tersebut dapat diganti adapter
Firebase tanpa membongkar halaman.

Data demo dibuat hanya jika key belum ada. Gunakan **Pengaturan → Reset Demo
Data** pada admin untuk mengembalikan seluruh data awal.

## Pemeriksaan internal

```bash
npm run check
```

Perintah tersebut memeriksa file wajib dan melakukan parsing sintaks seluruh
file JavaScript.

## Firebase Stage 2

Folder `shared/firebase/` dan `firebase/` hanya placeholder. Firebase tidak
diinisialisasi dan aplikasi tidak membutuhkan API key. Rules saat ini
`deny-all` agar tidak pernah terbuka secara tidak sengaja.

Stage 2 direncanakan mengganti implementasi data layer dengan Firebase Auth,
Firestore, Storage, dan Cloud Messaging, lalu menambahkan security rules serta
index sesuai model role admin/customer.

## Android / APK

Capacitor belum dipasang. Rencana integrasi dan build APK/AAB tersedia di
`android/README.md`.

## Desktop / EXE

Shell Electron dasar tersedia di `desktop/`, tetapi dependency belum dipasang
dan EXE belum dibuat. Rencana packaging tersedia di `desktop/README.md`.
