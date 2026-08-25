# VELORA Android

Stage 1 belum memasang Capacitor dan belum menghasilkan APK. Web app sengaja dibuat
responsif dan tanpa framework agar dapat dibungkus pada tahap berikutnya.

Rencana Stage Android:

1. Pasang `@capacitor/core`, `@capacitor/cli`, dan `@capacitor/android`.
2. Inisialisasi aplikasi dengan app ID khusus bisnis.
3. Arahkan `webDir` ke hasil web VELORA.
4. Jalankan `npx cap add android` dan `npx cap sync`.
5. Uji izin lokasi, kamera/file picker, notifikasi, dan penyimpanan pada emulator.
6. Build APK/AAB melalui Android Studio setelah Firebase Stage 2 siap.

LocalStorage Stage 1 dapat dipakai untuk demo di WebView, tetapi sinkronisasi lintas
perangkat baru tersedia setelah backend Firebase diaktifkan.
