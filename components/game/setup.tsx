"use client";

import { useMemo, useState } from "react";
import { Plus, Sparkles, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { dailySeed } from "@/lib/game/random";
import type { Category, Difficulty, GameMode, GameSettings } from "@/lib/types";

const avatars = ["🦊", "🐼", "🐯", "🐸", "🐙", "🦄", "🐨", "🐧"];
const colors = ["#7c3aed", "#e11d48", "#0284c7", "#16a34a", "#ea580c", "#db2777"];

interface DraftPlayer { name: string; avatar: string; color: string }

export function GameSetup({ settings, onStart }: { settings: GameSettings; onStart: (players: DraftPlayer[], settings: GameSettings, seed?: number) => void }) {
  const [players, setPlayers] = useState<DraftPlayer[]>([
    { name: "Pemain 1", avatar: avatars[0], color: colors[0] },
    { name: "Pemain 2", avatar: avatars[1], color: colors[1] }
  ]);
  const [config, setConfig] = useState(settings);
  const [daily, setDaily] = useState(false);
  const duplicate = useMemo(() => new Set(players.map((player) => player.name.trim().toLowerCase())).size !== players.length, [players]);
  const invalid = duplicate || players.some((player) => !player.name.trim());

  const update = (index: number, patch: Partial<DraftPlayer>) => setPlayers((current) => current.map((player, playerIndex) => playerIndex === index ? { ...player, ...patch } : player));

  return <section className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.1fr_.9fr]" aria-labelledby="setup-title">
    <div className="paper-card relative overflow-hidden p-6 sm:p-8">
      <div className="absolute -right-10 -top-10 size-40 rounded-full bg-amber-300/40" />
      <p className="eyebrow">Tim petualang</p>
      <h1 id="setup-title" className="mt-2 font-display text-4xl font-black leading-none text-stone-900 sm:text-5xl">Siapa yang naik<br/>lebih cepat?</h1>
      <div className="mt-8 space-y-4">
        {players.map((player, index) => <div key={index} className="grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-3xl border-2 border-stone-900/10 bg-white/70 p-3">
          <button onClick={() => update(index, { avatar: avatars[(avatars.indexOf(player.avatar) + 1) % avatars.length] })} className="grid size-14 place-items-center rounded-2xl bg-stone-100 text-3xl" aria-label={`Ganti avatar ${player.name}`}>{player.avatar}</button>
          <div>
            <label className="sr-only" htmlFor={`player-${index}`}>Nama pemain {index + 1}</label>
            <input id={`player-${index}`} maxLength={18} value={player.name} onChange={(event) => update(index, { name: event.target.value })} className="w-full border-0 bg-transparent text-lg font-black outline-none focus:ring-0" />
            <div className="mt-2 flex gap-1.5" aria-label="Pilih warna token">{colors.map((color) => <button key={color} onClick={() => update(index, { color })} className="size-5 rounded-full ring-offset-2 transition hover:scale-110" style={{ background: color, boxShadow: player.color === color ? "0 0 0 2px white, 0 0 0 4px #292524" : undefined }} aria-label={`Warna ${color}`} />)}</div>
          </div>
          {players.length > 2 && <button onClick={() => setPlayers((current) => current.filter((_, playerIndex) => playerIndex !== index))} className="rounded-xl p-2 text-rose-500 hover:bg-rose-50" aria-label={`Hapus ${player.name}`}><Trash2 size={19}/></button>}
        </div>)}
      </div>
      {duplicate && <p className="mt-3 font-bold text-rose-600" role="alert">Setiap pemain harus memakai nama unik.</p>}
      {players.length < 6 && <Button variant="ghost" className="mt-4" onClick={() => setPlayers((current) => [...current, { name: `Pemain ${current.length + 1}`, avatar: avatars[current.length], color: colors[current.length] }])}><Plus size={18}/> Tambah pemain</Button>}
    </div>

    <div className="space-y-5">
      <div className="paper-card p-6">
        <p className="eyebrow">Aturan ronde</p>
        <div className="mt-5 space-y-5">
          <OptionGroup label="Mode" value={config.mode} options={[{ value: "learning", label: "Belajar", note: "Hint + undo" }, { value: "playing", label: "Bermain", note: "Skor kompetitif" }]} onChange={(mode) => setConfig({ ...config, mode: mode as GameMode })}/>
          <OptionGroup label="Kesulitan" value={config.difficulty} options={[{ value: "easy", label: "Easy" }, { value: "medium", label: "Medium" }, { value: "hard", label: "Hard" }]} onChange={(difficulty) => setConfig({ ...config, difficulty: difficulty as Difficulty })}/>
          <OptionGroup label="Kategori" value={config.category} options={[{ value: "mixed", label: "Campuran" }, { value: "addition", label: "+" }, { value: "subtraction", label: "−" }, { value: "multiplication", label: "×" }, { value: "division", label: "÷" }]} onChange={(category) => setConfig({ ...config, category: category as Category })}/>
        </div>
      </div>
      <button onClick={() => setDaily(!daily)} className={`flex w-full items-center gap-4 rounded-3xl border-2 p-4 text-left transition ${daily ? "border-violet-600 bg-violet-100" : "border-stone-900/10 bg-white/60"}`}>
        <span className="grid size-12 place-items-center rounded-2xl bg-amber-300"><Sparkles/></span><span><strong className="block">Daily Challenge</strong><small>Papan yang sama untuk semua pemain hari ini.</small></span>
      </button>
      <Button className="w-full text-lg" disabled={invalid} onClick={() => onStart(players, config, daily ? dailySeed() : undefined)}>Mulai petualangan <span aria-hidden>→</span></Button>
    </div>
  </section>;
}

function OptionGroup({ label, value, options, onChange }: { label: string; value: string; options: Array<{ value: string; label: string; note?: string }>; onChange: (value: string) => void }) {
  return <fieldset><legend className="mb-2 text-sm font-black uppercase tracking-wider text-stone-500">{label}</legend><div className="flex flex-wrap gap-2">{options.map((option) => <button type="button" key={option.value} onClick={() => onChange(option.value)} className={`rounded-2xl border-2 px-4 py-2 text-sm font-black transition ${value === option.value ? "border-stone-900 bg-stone-900 text-white" : "border-stone-200 bg-white hover:border-violet-300"}`}>{option.label}{option.note && <small className="ml-2 opacity-70">{option.note}</small>}</button>)}</div></fieldset>;
}
