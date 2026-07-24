"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Lightbulb, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import type { MathQuestion } from "@/lib/types";

export function QuestionPanel({ question, learning, onAnswer }: { question: MathQuestion; learning: boolean; onAnswer: (value: number, hint: boolean) => Promise<{ correct: boolean; explanation: string }> }) {
  const [input, setInput] = useState("");
  const [seconds, setSeconds] = useState(20);
  const [hint, setHint] = useState(false);
  const [feedback, setFeedback] = useState<{ correct: boolean; explanation: string } | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (submitted) return;
    const interval = window.setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(interval);
  }, [submitted]);

  useEffect(() => { if (seconds === 0 && !submitted) void submit(); }, [seconds]);
  const submit = async () => {
    if (submitted) return;
    setSubmitted(true);
    setFeedback(await onAnswer(Number(input), hint));
  };

  return <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-50 grid place-items-center bg-stone-950/65 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="question-title">
    <motion.div initial={{ y: 30, scale: .95 }} animate={{ y: 0, scale: 1 }} className="w-full max-w-lg overflow-hidden rounded-[2rem] bg-[#fffaf0] shadow-2xl">
      <div className="h-3 bg-stone-200"><motion.div className={`h-full ${seconds < 6 ? "bg-rose-500" : "bg-violet-500"}`} initial={{ width: "100%" }} animate={{ width: `${seconds * 5}%` }}/></div>
      <div className="p-6 sm:p-8">
        {!feedback ? <>
          <div className="flex items-center justify-between"><span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-black uppercase text-violet-700">{question.category}</span><strong className={seconds < 6 ? "text-rose-600" : ""}>{seconds} detik</strong></div>
          <h2 id="question-title" className="my-8 text-center font-display text-5xl font-black sm:text-6xl">{question.prompt}</h2>
          <label htmlFor="answer" className="mb-2 block text-sm font-black text-stone-500">Jawabanmu</label><input id="answer" autoFocus inputMode="numeric" value={input} onChange={(event) => setInput(event.target.value.replace(/[^0-9-]/g, ""))} onKeyDown={(event) => { if (event.key === "Enter") void submit(); }} className="w-full rounded-2xl border-4 border-stone-200 bg-white px-5 py-4 text-center text-3xl font-black outline-none focus:border-violet-500" />
          <AnimatePresence>{hint && <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} className="mt-4 rounded-2xl bg-amber-100 p-4 text-sm font-bold">💡 {question.hint}</motion.p>}</AnimatePresence>
          <div className="mt-5 flex gap-3">{learning && <Button variant="secondary" onClick={() => hint ? setInput((value) => value.slice(0, -1)) : setHint(true)}><span>{hint ? <RotateCcw size={18}/> : <Lightbulb size={18}/>}</span>{hint ? "Undo" : "Hint"}</Button>}<Button className="flex-1" disabled={!input && seconds > 0} onClick={() => void submit()}>Kunci jawaban</Button></div>
        </> : <div className="text-center" aria-live="polite"><div className="text-7xl">{feedback.correct ? "🎉" : "🧠"}</div><h2 className="mt-4 font-display text-4xl font-black">{feedback.correct ? "Hebat!" : "Yuk, pahami"}</h2><p className="mx-auto mt-3 max-w-sm text-stone-600">{feedback.explanation}</p><p className="mt-6 text-sm font-black uppercase tracking-widest text-violet-700">Menyiapkan giliran berikutnya…</p></div>}
      </div>
    </motion.div>
  </motion.div>;
}
