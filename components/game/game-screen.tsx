"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Crown, DoorOpen, Dices, Flame, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { GameBoard } from "./board";
import { QuestionPanel } from "./question-panel";
import { Button } from "@/components/ui/button";
import { useGameStore } from "@/lib/store/game-store";
import { playSound } from "@/lib/audio";

export function GameScreen({ onExit }: { onExit: () => void }) {
  const game = useGameStore();
  const [rolling, setRolling] = useState(false);
  const current = game.players[game.currentPlayer];
  const winner = game.players.find((player) => player.id === game.winnerId);

  useEffect(() => {
    if (game.status === "playing" && game.dice !== null && !game.winnerId) {
      const timeout = window.setTimeout(() => game.nextTurn(), 900);
      return () => window.clearTimeout(timeout);
    }
  }, [game.status, game.dice, game.winnerId]);

  useEffect(() => { if (winner) playSound("win", game.settings.sound); }, [winner?.id]);

  const roll = async () => {
    setRolling(true);
    playSound("dice", game.settings.sound);
    await new Promise((resolve) => setTimeout(resolve, 650));
    await game.rollDice();
    setRolling(false);
  };
  const exit = async () => {
    if (confirm("Keluar dari permainan? Progres tersimpan otomatis dan dapat dilanjutkan.")) onExit();
  };

  return <div className="mx-auto max-w-7xl">
    <header className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><p className="eyebrow">Giliran sekarang</p><h1 className="font-display text-3xl font-black"><span>{current?.avatar}</span> {current?.name}</h1></div><Button variant="ghost" onClick={() => void exit()}><DoorOpen size={18}/> Keluar</Button></header>
    <div className="grid gap-5 xl:grid-cols-[1fr_300px]">
      <GameBoard board={game.board} players={game.players}/>
      <aside className="space-y-4">
        <div className="paper-card p-5"><div className="mb-4 flex items-center justify-between"><strong>Petualang</strong><span className="text-xs font-black uppercase text-stone-400">Kotak / skor</span></div><div className="space-y-3">{game.players.map((player, index) => <div key={player.id} className={`flex items-center gap-3 rounded-2xl p-3 ${index === game.currentPlayer ? "bg-violet-100 ring-2 ring-violet-400" : "bg-white/60"}`}><span className="text-2xl">{player.avatar}</span><div className="min-w-0 flex-1"><strong className="block truncate">{player.name}</strong><span className="text-xs text-stone-500">Kotak {player.position} · {player.score} poin</span></div>{player.combo > 1 && <span className="flex items-center text-sm font-black text-orange-600"><Flame size={15}/>{player.combo}</span>}</div>)}</div></div>
        <div className="paper-card grid place-items-center p-6 text-center"><motion.div animate={rolling ? { rotate: [0, 90, 180, 270, 360], scale: [1, 1.3, .8, 1] } : {}} transition={{ repeat: rolling ? Infinity : 0, duration: .45 }} className="grid size-24 place-items-center rounded-3xl bg-stone-900 font-display text-5xl font-black text-white shadow-chunky">{game.dice ?? "?"}</motion.div><Button className="mt-6 w-full" disabled={rolling || game.status !== "playing"} onClick={() => void roll()}><Dices/> {rolling ? "Mengocok…" : "Lempar dadu"}</Button><p className="mt-3 text-xs text-stone-500">Jawab benar untuk mempertahankan langkah.</p></div>
      </aside>
    </div>
    <AnimatePresence>{game.status === "question" && game.question && <QuestionPanel key={game.question.id} question={game.question} learning={game.settings.mode === "learning"} onAnswer={async (value, hint) => { const result = await game.answer(value, hint); playSound(result.correct ? "correct" : "wrong", game.settings.sound); return result; }}/>}</AnimatePresence>
    <AnimatePresence>{winner && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[60] grid place-items-center overflow-hidden bg-violet-950/90 p-4 text-white"><div className="confetti"/><motion.div initial={{ scale: .6, y: 40 }} animate={{ scale: 1, y: 0 }} className="relative text-center"><Crown className="mx-auto text-amber-300" size={70}/><p className="mt-5 text-sm font-black uppercase tracking-[.3em] text-amber-300">Juara matematika</p><h2 className="mt-3 font-display text-6xl font-black">{winner.avatar} {winner.name}</h2><div className="mt-6 flex justify-center gap-6"><span className="flex items-center gap-2"><Star/> {winner.score} poin</span><span className="flex items-center gap-2"><Flame/> Combo {winner.maxCombo}</span></div><Button variant="secondary" className="mt-8" onClick={async () => { await game.abandon(); onExit(); }}>Kembali ke beranda</Button></motion.div></motion.div>}</AnimatePresence>
  </div>;
}
