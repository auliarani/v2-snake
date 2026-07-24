# API Internal

## Mesin permainan

### `createBoard(seed)`

Menghasilkan lima ular dan lima tangga valid pada papan 50 kotak. Seed yang sama menghasilkan papan yang sama.

### `createQuestion(difficulty, category, seed)`

Menghasilkan soal beserta jawaban, hint, kategori aktual, dan penjelasan. Pembagian selalu menghasilkan bilangan bulat.

### `resolveMove(position, roll, board)`

Mengembalikan kotak pendaratan, posisi akhir setelah ular atau tangga, dan tujuan transport bila ada. Lemparan yang melewati 50 tidak menggerakkan token.

### `calculateScore(correct, responseMs, combo, usedHint)`

Menghitung skor dasar, bonus waktu, bonus combo, penalti hint, atau penalti jawaban salah.

## Endpoint sinkronisasi

### `GET /api/leaderboard`

Mengembalikan maksimal 100 skor tersinkron, diurutkan dari skor tertinggi.

### `POST /api/leaderboard`

Menerima `{ entries: LeaderboardEntry[] }` dengan maksimal 24 entri per permintaan. ID bersifat idempoten sehingga sinkronisasi ulang tidak menggandakan data.
