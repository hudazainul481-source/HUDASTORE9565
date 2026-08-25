# VELORA Desktop

Folder ini menyiapkan shell Electron untuk tahap desktop berikutnya. Stage 1 belum
menginstal dependency atau menghasilkan file EXE.

Pada tahap packaging:

1. Tinjau versi Electron yang akan digunakan.
2. Jalankan `npm install` dari folder `desktop/`.
3. Uji `npm start`.
4. Tambahkan konfigurasi target Windows pada `electron-builder`.
5. Jalankan `npm run package` untuk menghasilkan installer.

`contextIsolation` aktif dan `nodeIntegration` nonaktif agar halaman aplikasi tidak
mendapat akses Node.js secara langsung.
