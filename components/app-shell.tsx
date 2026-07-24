"use client";

import { BarChart3, BookOpen, Download, Gamepad2, GraduationCap, History, Home, Info, Medal, Menu, Moon, RotateCcw, Settings, ShieldCheck, Smartphone, Trophy, Volume2, VolumeX, WifiOff, X } from "lucide-react";
import { Component, type ErrorInfo, type ReactNode, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { GameSetup } from "@/components/game/setup";
import { GameScreen } from "@/components/game/game-screen";
import { exportLocalData, localDb, resetLocalData } from "@/lib/db/client";
import { loadSavedSettings, useGameStore } from "@/lib/store/game-store";
import type { AnswerRecord, Category, GameRecord } from "@/lib/types";

type View = "home" | "start" | "leaderboard" | "stats" | "teacher" | "history" | "achievements" | "settings" | "about" | "game";
const navigation: Array<{ id: View; label: string; icon: typeof Home }> = [
  { id: "home", label: "Home", icon: Home }, { id: "start", label: "Mulai", icon: Gamepad2 },
  { id: "leaderboard", label: "Leaderboard", icon: Trophy }, { id: "stats", label: "Statistik", icon: BarChart3 },
  { id: "teacher", label: "Dashboard Guru", icon: GraduationCap }, { id: "history", label: "Riwayat", icon: History },
  { id: "achievements", label: "Achievement", icon: Medal }, { id: "settings", label: "Pengaturan", icon: Settings },
  { id: "about", label: "About", icon: Info }
];

export function AppShell() {
  const game = useGameStore();
  const [view, setView] = useState<View>("home");
  const [menu, setMenu] = useState(false);
  const [online, setOnline] = useState(true);

  useEffect(() => {
    setOnline(navigator.onLine);
    const saved = loadSavedSettings();
    if (saved) game.updateSettings(saved);
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update); window.addEventListener("offline", update);
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); };
  }, []);

  useEffect(() => { document.documentElement.dataset.theme = game.settings.theme; }, [game.settings.theme]);
  const navigate = (target: View) => { setView(target); setMenu(false); window.scrollTo({ top: 0, behavior: "smooth" }); };

  if (view === "game") return <main className="min-h-screen p-3 sm:p-6"><GameScreen onExit={() => setView("home")}/></main>;

  return <div className="min-h-screen">
    <a href="#main" className="skip-link">Lewati ke konten</a>
    <header className="sticky top-0 z-40 border-b border-stone-900/10 bg-[#fff8e8]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6">
        <button onClick={() => navigate("home")} className="flex items-center gap-3 text-left"><span className="grid size-12 rotate-3 place-items-center rounded-2xl bg-violet-600 text-2xl shadow-[0_4px_0_#4c1d95]">🪜</span><span><strong className="block font-display text-xl leading-none">Math Ladder</strong><small className="font-bold text-stone-500">Naik lewat angka</small></span></button>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigasi utama">{navigation.slice(0, 5).map((item) => <NavButton key={item.id} item={item} active={view === item.id} onClick={() => navigate(item.id)}/>)}</nav>
        <div className="flex items-center gap-2">{!online && <span className="hidden items-center gap-1 rounded-full bg-stone-900 px-3 py-1 text-xs font-black text-white sm:flex"><WifiOff size={13}/> Offline siap</span>}<button onClick={() => setMenu(!menu)} className="grid size-12 place-items-center rounded-2xl bg-white lg:hidden" aria-expanded={menu} aria-label="Buka menu">{menu ? <X/> : <Menu/>}</button></div>
      </div>
      {menu && <nav className="grid grid-cols-2 gap-2 border-t p-4 lg:hidden">{navigation.map((item) => <NavButton key={item.id} item={item} active={view === item.id} onClick={() => navigate(item.id)}/>)}</nav>}
    </header>
    <main id="main" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      {view === "home" && <HomeView onNavigate={navigate} onResume={async () => { if (await game.resume()) setView("game"); }}/>} 
      {view === "start" && <GameSetup settings={game.settings} onStart={(players, settings, seed) => { game.startGame(players, settings, seed); setView("game"); }}/>} 
      {view === "leaderboard" && <LeaderboardView/>}
      {view === "stats" && <StatisticsView/>}
      {view === "teacher" && <TeacherView/>}
      {view === "history" && <HistoryView/>}
      {view === "achievements" && <AchievementView/>}
      {view === "settings" && <SettingsView/>}
      {view === "about" && <AboutView/>}
    </main>
    <footer className="mx-auto flex max-w-7xl flex-col gap-2 border-t border-stone-900/10 px-6 py-8 text-sm text-stone-500 sm:flex-row sm:justify-between"><span>Math Ladder v1.0.0 · Offline-first PWA</span><span>Created by byaku</span></footer>
  </div>;
}

function NavButton({ item, active, onClick }: { item: typeof navigation[number]; active: boolean; onClick: () => void }) { const Icon = item.icon; return <button onClick={onClick} className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-black transition ${active ? "bg-stone-900 text-white" : "text-stone-600 hover:bg-white"}`}><Icon size={17}/>{item.label}</button>; }

function HomeView({ onNavigate, onResume }: { onNavigate: (view: View) => void; onResume: () => void }) {
  const [hasSave, setHasSave] = useState(false);
  useEffect(() => { void localDb.saves.count().then((count) => setHasSave(count > 0)); }, []);
  return <div>
    <section className="hero-grid relative overflow-hidden rounded-[2.5rem] bg-stone-900 px-6 py-12 text-white shadow-2xl sm:px-12 sm:py-16 lg:min-h-[570px]">
      <div className="relative z-10 max-w-2xl"><span className="inline-flex rotate-[-2deg] items-center gap-2 rounded-full bg-amber-300 px-4 py-2 text-xs font-black uppercase tracking-wider text-stone-900"><ShieldCheck size={16}/> Belajar tanpa internet</span><h1 className="mt-7 font-display text-5xl font-black leading-[.92] tracking-tight sm:text-7xl lg:text-8xl">Hitung.<br/><span className="text-amber-300">Lempar.</span><br/>Naik!</h1><p className="mt-6 max-w-lg text-lg text-stone-300">Petualangan ular tangga matematika untuk 2–6 pemain. Kuasai soal, bangun combo, dan jadilah yang pertama mencapai puncak.</p><div className="mt-8 flex flex-wrap gap-3"><Button variant="secondary" onClick={() => onNavigate("start")}>Mulai bermain <span>→</span></Button>{hasSave && <Button className="bg-white text-violet-800 shadow-[0_5px_0_#c4b5fd]" onClick={onResume}>Lanjutkan game</Button>}</div></div>
      <div className="hero-board" aria-hidden><div className="hero-piece hero-piece-one">🦊</div><div className="hero-piece hero-piece-two">🐼</div><span className="hero-dice">⚄</span><span className="hero-snake">〰</span><span className="hero-ladder">🪜</span></div>
    </section>
    <section className="mt-12 grid gap-4 md:grid-cols-3"><Feature number="01" title="Tak pernah kehabisan soal" text="Soal prosedural dari lima kategori dan tiga tingkat kesulitan."/><Feature number="02" title="Kemajuan yang terlihat" text="Akurasi, combo, penguasaan materi, dan heatmap kesalahan tersimpan lokal."/><Feature number="03" title="Kelas tetap terkendali" text="Dashboard guru dengan filter serta ekspor CSV dan JSON, bahkan saat offline."/></section>
  </div>;
}

function Feature({ number, title, text }: { number: string; title: string; text: string }) { return <article className="paper-card group p-6"><span className="font-display text-4xl font-black text-violet-300 transition group-hover:text-violet-600">{number}</span><h2 className="mt-8 font-display text-2xl font-black">{title}</h2><p className="mt-2 text-sm leading-relaxed text-stone-600">{text}</p></article>; }

function useData() {
  const [games, setGames] = useState<GameRecord[]>([]); const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  useEffect(() => { void Promise.all([localDb.games.orderBy("playedAt").reverse().toArray(), localDb.answers.toArray()]).then(([gameRows, answerRows]) => { setGames(gameRows); setAnswers(answerRows); }); }, []);
  return { games, answers };
}

function LeaderboardView() { const { games } = useData(); const rows = games.flatMap((game) => game.scores.map((score) => ({ ...score, date: game.playedAt, winner: game.winner === score.name, difficulty: game.difficulty }))).sort((a, b) => b.score - a.score).slice(0, 50); return <Page title="Leaderboard" eyebrow="Hall of fame" description="Peringkat tersimpan di perangkat dan dapat disinkronkan saat online."><div className="paper-card overflow-hidden"><div className="divide-y divide-stone-200">{rows.length ? rows.map((row, index) => <div key={`${row.date}-${row.name}`} className="grid grid-cols-[50px_1fr_auto] items-center gap-3 p-4 sm:px-6"><span className={`grid size-10 place-items-center rounded-xl font-black ${index < 3 ? "bg-amber-300" : "bg-stone-100"}`}>{index + 1}</span><div><strong>{row.name} {row.winner && "👑"}</strong><small className="block capitalize text-stone-500">{row.difficulty} · {new Date(row.date).toLocaleDateString("id-ID")}</small></div><b className="text-violet-700">{row.score}</b></div>) : <Empty icon="🏆" text="Selesaikan permainan pertama untuk mengisi leaderboard."/>}</div></div></Page>; }

function StatisticsView() { const { answers, games } = useData(); const total = answers.length; const correct = answers.filter((a) => a.correct).length; const average = total ? answers.reduce((sum, a) => sum + a.responseMs, 0) / total : 0; const bestCombo = Math.max(0, ...games.flatMap((game) => game.scores.map((score) => score.maxCombo ?? 0))); const category = categoryStats(answers); return <Page title="Statistik Belajar" eyebrow="Jejak penguasaan" description="Semua jawaban diringkas menjadi insight yang mudah ditindaklanjuti."><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Metric label="Akurasi" value={`${total ? Math.round(correct / total * 100) : 0}%`} note={`${correct} dari ${total} benar`}/><Metric label="Waktu respon" value={`${(average / 1000).toFixed(1)}s`} note="Rata-rata semua soal"/><Metric label="Combo terbaik" value={String(bestCombo)} note="Jawaban benar beruntun"/><Metric label="Soal diselesaikan" value={String(total)} note="Sepanjang waktu"/></div><div className="mt-6 grid gap-6 lg:grid-cols-2"><div className="paper-card p-6"><h2 className="font-display text-2xl font-black">Penguasaan materi</h2><div className="mt-6 space-y-5">{category.map((item) => <Progress key={item.category} label={labelCategory(item.category)} value={item.accuracy}/>)}</div></div><div className="paper-card p-6"><h2 className="font-display text-2xl font-black">Heatmap kesalahan</h2><p className="mt-1 text-sm text-stone-500">Warna pekat menandakan area yang perlu dilatih.</p><div className="mt-6 grid grid-cols-2 gap-3">{category.map((item) => <div key={item.category} className="grid aspect-[2/1] place-items-center rounded-2xl text-center" style={{ background: `rgba(225,29,72,${Math.max(.08, item.errors / Math.max(1, total)) * 2.5})` }}><span><strong className="block text-2xl">{item.errors}</strong><small>{labelCategory(item.category)}</small></span></div>)}</div></div></div></Page>; }

function TeacherView() { const { answers } = useData(); const [category, setCategory] = useState("all"); const [difficulty, setDifficulty] = useState("all"); const filtered = answers.filter((answer) => (category === "all" || answer.category === category) && (difficulty === "all" || answer.difficulty === difficulty)); const download = (format: "csv" | "json") => { const content = format === "json" ? JSON.stringify(filtered, null, 2) : ["pemain,kategori,kesulitan,benar,waktu_ms,tanggal", ...filtered.map((row) => `${row.playerName},${row.category},${row.difficulty},${row.correct},${row.responseMs},${new Date(row.createdAt).toISOString()}`)].join("\n"); saveFile(content, `math-ladder-report.${format}`, format === "json" ? "application/json" : "text/csv"); }; return <Page title="Dashboard Guru" eyebrow="Ruang kendali kelas" description="Saring performa, temukan pola, lalu bawa data ke perangkat analitik pilihan."><div className="paper-card p-5"><div className="flex flex-wrap gap-3"><Select label="Kategori" value={category} onChange={setCategory} options={["all", "addition", "subtraction", "multiplication", "division"]}/><Select label="Kesulitan" value={difficulty} onChange={setDifficulty} options={["all", "easy", "medium", "hard"]}/><div className="ml-auto flex gap-2"><Button variant="ghost" onClick={() => download("csv")}><Download size={17}/> CSV</Button><Button variant="ghost" onClick={() => download("json")}><Download size={17}/> JSON</Button></div></div></div><div className="mt-5 overflow-x-auto rounded-3xl bg-white"><table className="w-full min-w-[650px] text-left"><thead className="bg-stone-900 text-white"><tr>{["Pemain", "Kategori", "Level", "Hasil", "Waktu", "Tanggal"].map((label) => <th key={label} className="p-4 text-xs uppercase tracking-wider">{label}</th>)}</tr></thead><tbody>{filtered.slice().reverse().slice(0, 100).map((row) => <tr key={row.id} className="border-b"><td className="p-4 font-bold">{row.playerName}</td><td className="p-4">{labelCategory(row.category)}</td><td className="p-4 capitalize">{row.difficulty}</td><td className="p-4">{row.correct ? "✅ Benar" : "❌ Salah"}</td><td className="p-4">{(row.responseMs / 1000).toFixed(1)}s</td><td className="p-4">{new Date(row.createdAt).toLocaleDateString("id-ID")}</td></tr>)}</tbody></table>{!filtered.length && <Empty icon="📋" text="Belum ada jawaban untuk filter ini."/>}</div></Page>; }

function HistoryView() { const { games } = useData(); return <Page title="Riwayat Permainan" eyebrow="Arsip petualangan" description="Lihat kembali pemenang dan skor dari setiap ronde."><div className="grid gap-4">{games.length ? games.map((game) => <article key={game.id} className="paper-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center"><span className="grid size-14 place-items-center rounded-2xl bg-amber-300 text-2xl">🏆</span><div className="flex-1"><h2 className="font-display text-xl font-black">{game.winner} menang</h2><p className="text-sm text-stone-500">{game.playerCount} pemain · {game.mode} · {game.difficulty} · {new Date(game.playedAt).toLocaleString("id-ID")}</p></div><div className="flex flex-wrap gap-2">{game.scores.map((score) => <span key={score.name} className="rounded-full bg-stone-100 px-3 py-1 text-xs font-bold">{score.name}: {score.score}</span>)}</div></article>) : <Empty icon="🗃️" text="Riwayat permainan masih kosong."/>}</div></Page>; }

function AchievementView() { const { answers, games } = useData(); const correct = answers.filter((a) => a.correct).length; const achievements = [{ icon: "🔥", name: "Api Combo", unlocked: correct >= 3, note: "Jawab 3 soal benar" }, { icon: "🧠", name: "Ahli Hitung", unlocked: correct >= 10, note: "Jawab 10 soal benar" }, { icon: "👑", name: "Juara Pertama", unlocked: games.length >= 1, note: "Selesaikan satu game" }, { icon: "🌈", name: "Serba Bisa", unlocked: new Set(answers.map((a) => a.category)).size === 4, note: "Latih semua kategori" }, { icon: "⚡", name: "Kilat", unlocked: answers.some((a) => a.correct && a.responseMs < 5000), note: "Benar di bawah 5 detik" }, { icon: "🏔️", name: "Pendaki Puncak", unlocked: games.length >= 5, note: "Selesaikan 5 game" }]; return <Page title="Achievement Gallery" eyebrow="Koleksi pencapaian" description={`${achievements.filter((item) => item.unlocked).length} dari ${achievements.length} badge berhasil dibuka.`}><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{achievements.map((item) => <article key={item.name} className={`paper-card p-6 text-center transition ${item.unlocked ? "" : "grayscale opacity-45"}`}><span className="text-6xl">{item.icon}</span><h2 className="mt-4 font-display text-xl font-black">{item.name}</h2><p className="mt-1 text-sm text-stone-500">{item.note}</p><span className={`mt-4 inline-block rounded-full px-3 py-1 text-xs font-black ${item.unlocked ? "bg-emerald-100 text-emerald-700" : "bg-stone-200"}`}>{item.unlocked ? "TERBUKA" : "TERKUNCI"}</span></article>)}</div></Page>; }

function SettingsView() { const game = useGameStore(); const reset = async () => { if (confirm("Hapus seluruh leaderboard, statistik, dan riwayat di perangkat ini?")) { await resetLocalData(); location.reload(); } }; const exportData = async () => saveFile(JSON.stringify(await exportLocalData(), null, 2), "math-ladder-backup.json", "application/json"); return <Page title="Pengaturan" eyebrow="Sesuaikan pengalaman" description="Preferensi tersimpan di perangkat dan tetap aktif saat offline."><div className="mx-auto max-w-2xl space-y-4"><SettingRow icon={game.settings.sound ? Volume2 : VolumeX} title="Efek suara" note="Suara dadu, jawaban, dan kemenangan"><Toggle value={game.settings.sound} onChange={(sound) => game.updateSettings({ sound })}/></SettingRow><SettingRow icon={Smartphone} title="Getaran" note="Feedback haptic pada perangkat yang mendukung"><Toggle value={game.settings.vibration} onChange={(vibration) => game.updateSettings({ vibration })}/></SettingRow><SettingRow icon={Moon} title="Tema" note="Pilih suasana tampilan"><select value={game.settings.theme} onChange={(e) => game.updateSettings({ theme: e.target.value as typeof game.settings.theme })} className="rounded-xl border-2 bg-white px-3 py-2 font-bold"><option value="sunrise">Sunrise</option><option value="night">Night</option><option value="forest">Forest</option></select></SettingRow><SettingRow icon={Download} title="Backup data" note="Ekspor seluruh data lokal ke JSON"><Button variant="ghost" onClick={() => void exportData()}>Ekspor</Button></SettingRow><SettingRow icon={RotateCcw} title="Reset data" note="Hapus semua progres di perangkat"><Button variant="danger" size="sm" onClick={() => void reset()}>Reset</Button></SettingRow></div></Page>; }

function AboutView() { return <Page title="Tentang Math Ladder" eyebrow="Belajar sambil bermain" description="PWA matematika local-first yang membuat latihan bersama terasa seperti petualangan papan."><div className="grid gap-6 lg:grid-cols-2"><div className="paper-card p-8"><BookOpen className="text-violet-600" size={42}/><h2 className="mt-5 font-display text-3xl font-black">Mengapa dibuat?</h2><p className="mt-3 leading-relaxed text-stone-600">Math Ladder menggabungkan latihan berhitung prosedural dengan permainan sosial. Tidak ada akun, iklan, atau koneksi wajib. Semua data utama berada di perangkat, sehingga kelas tetap berjalan di mana saja.</p><div className="mt-8 rounded-2xl bg-violet-100 p-4 font-black text-violet-800">Created by byaku</div></div><div className="paper-card p-8"><h2 className="font-display text-2xl font-black">Prinsip produk</h2><ul className="mt-5 space-y-4">{["Offline penuh setelah PWA terpasang", "Ramah keyboard dan screen reader", "Soal unik tanpa batas", "Data siswa tetap local-first", "Pemulihan otomatis dari autosave"].map((item) => <li key={item} className="flex gap-3"><span className="text-emerald-600">✓</span><span>{item}</span></li>)}</ul></div></div></Page>; }

function Page({ title, eyebrow, description, children }: { title: string; eyebrow: string; description: string; children: ReactNode }) { return <section><p className="eyebrow">{eyebrow}</p><h1 className="mt-2 font-display text-4xl font-black sm:text-6xl">{title}</h1><p className="mt-3 max-w-2xl text-stone-600">{description}</p><div className="mt-8">{children}</div></section>; }
function Metric({ label, value, note }: { label: string; value: string; note: string }) { return <article className="paper-card p-6"><small className="font-black uppercase tracking-wider text-stone-500">{label}</small><strong className="mt-3 block font-display text-5xl font-black text-violet-700">{value}</strong><p className="mt-1 text-sm text-stone-500">{note}</p></article>; }
function Progress({ label, value }: { label: string; value: number }) { return <div><div className="mb-2 flex justify-between text-sm font-black"><span>{label}</span><span>{value}%</span></div><div className="h-3 overflow-hidden rounded-full bg-stone-200"><div className="h-full rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500" style={{ width: `${value}%` }}/></div></div>; }
function Select({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) { return <label className="text-sm font-black">{label}<select value={value} onChange={(event) => onChange(event.target.value)} className="ml-2 rounded-xl border-2 bg-white px-3 py-2 capitalize">{options.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>; }
function Empty({ icon, text }: { icon: string; text: string }) { return <div className="p-12 text-center"><span className="text-5xl">{icon}</span><p className="mt-4 font-bold text-stone-500">{text}</p></div>; }
function SettingRow({ icon: Icon, title, note, children }: { icon: typeof Settings; title: string; note: string; children: ReactNode }) { return <div className="paper-card flex items-center gap-4 p-5"><span className="grid size-12 place-items-center rounded-2xl bg-violet-100 text-violet-700"><Icon/></span><div className="flex-1"><strong className="block">{title}</strong><small className="text-stone-500">{note}</small></div>{children}</div>; }
function Toggle({ value, onChange }: { value: boolean; onChange: (value: boolean) => void }) { return <button role="switch" aria-checked={value} onClick={() => onChange(!value)} className={`relative h-8 w-14 rounded-full transition ${value ? "bg-violet-600" : "bg-stone-300"}`}><span className={`absolute top-1 size-6 rounded-full bg-white transition ${value ? "left-7" : "left-1"}`}/></button>; }
function categoryStats(answers: AnswerRecord[]) { const categories: Category[] = ["addition", "subtraction", "multiplication", "division"]; return categories.map((category) => { const rows = answers.filter((answer) => answer.category === category); const correct = rows.filter((answer) => answer.correct).length; return { category, accuracy: rows.length ? Math.round(correct / rows.length * 100) : 0, errors: rows.length - correct }; }); }
function labelCategory(category: Category) { return ({ addition: "Penjumlahan", subtraction: "Pengurangan", multiplication: "Perkalian", division: "Pembagian", mixed: "Campuran" })[category]; }
function saveFile(content: string, name: string, type: string) { const url = URL.createObjectURL(new Blob([content], { type })); const anchor = document.createElement("a"); anchor.href = url; anchor.download = name; anchor.click(); URL.revokeObjectURL(url); }

export class AppErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error("Recovered application error", error, info.componentStack); }
  render() { if (this.state.failed) return <main className="grid min-h-screen place-items-center p-6"><div className="paper-card max-w-md p-8 text-center"><span className="text-6xl">🛟</span><h1 className="mt-4 font-display text-3xl font-black">Permainan dipulihkan</h1><p className="mt-3 text-stone-600">Terjadi kendala tampilan. Autosave tetap aman di perangkat.</p><Button className="mt-6" onClick={() => location.reload()}>Muat ulang dengan aman</Button></div></main>; return this.props.children; }
}
