# Math Ladder

Math Ladder adalah Progressive Web App ular tangga matematika untuk 2–6 pemain. Aplikasi dirancang untuk kelas, keluarga, dan latihan mandiri; seluruh permainan, autosave, leaderboard, statistik, riwayat, serta ekspor tetap tersedia tanpa internet setelah PWA terpasang.

## Teknologi

- Next.js 15, React 19, dan TypeScript
- Tailwind CSS dan komponen bergaya shadcn/ui
- Zustand untuk state permainan
- Dexie/IndexedDB untuk penyimpanan local-first
- Netlify Database, Drizzle ORM, dan Netlify Functions untuk sinkronisasi opsional
- Framer Motion untuk animasi dan Howler untuk audio
- next-pwa/Workbox untuk instalasi dan cache offline
- Vitest dan Playwright untuk pengujian

## Menjalankan lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`. Untuk simulasi platform Netlify, gunakan `netlify dev --port 8889`.

## Produksi

```bash
npm run build
npm run start
```

Deploy ke Netlify menggunakan konfigurasi `netlify.toml`. Database Postgres dikelola otomatis; migrasi pada `netlify/database/migrations` diterapkan saat deploy.

## Pengujian

```bash
npm test
npm run test:e2e
```

Arsitektur dan kontrak internal tersedia di `docs/ARCHITECTURE.md` dan `docs/INTERNAL_API.md`.
