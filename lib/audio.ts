"use client";

import { Howl } from "howler";

const sounds = new Map<string, Howl>();
export function playSound(name: "dice" | "correct" | "wrong" | "win", enabled = true) {
  if (!enabled) return;
  let sound = sounds.get(name);
  if (!sound) {
    sound = new Howl({ src: [`/sounds/${name}.wav`], volume: name === "win" ? .45 : .25 });
    sounds.set(name, sound);
  }
  sound.play();
}
