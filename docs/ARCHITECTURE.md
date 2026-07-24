# Arsitektur Math Ladder

Math Ladder adalah aplikasi local-first. UI Next.js berjalan sebagai satu pengalaman aplikasi, Zustand menangani state sesi aktif, dan Dexie menyimpan autosave, hasil soal, leaderboard, statistik, serta riwayat di IndexedDB. Seluruh alur inti tetap berfungsi tanpa jaringan setelah service worker memasukkan aset produksi ke cache.

## Lapisan

- `lib/game` berisi logika murni untuk papan, soal, gerakan, skor, dan seed daily challenge.
- `lib/store` mengorkestrasi giliran, animasi langkah, autosave, penalti, badge, serta penyelesaian game.
- `lib/db/client.ts` mendefinisikan database lokal dan migrasi IndexedDB.
- `components/game` menyediakan setup, papan, modal soal, timer, serta layar kemenangan.
- `components/app-shell.tsx` menyediakan navigasi dan layar analitik.
- `netlify/functions` menyediakan sinkronisasi leaderboard opsional ke Netlify Database.

## Strategi offline

`next-pwa` menghasilkan service worker berversi. Network-first hanya berlaku untuk permintaan jaringan dan selalu memiliki fallback cache. Game tidak membutuhkan API untuk berjalan. Jika sinkronisasi leaderboard gagal, hasil lokal tetap menjadi sumber kebenaran dan tidak mengganggu sesi.

## Pemulihan

State disimpan pada setiap giliran dan setiap jawaban. Error boundary menawarkan reload aman, lalu pengguna dapat melanjutkan autosave terbaru dari Home. Migrasi Dexie menjaga kompatibilitas data lokal antarrilis.
