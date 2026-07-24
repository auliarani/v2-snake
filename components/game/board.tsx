"use client";

import { motion } from "framer-motion";
import type { LadderMap, Player } from "@/lib/types";

function visualCells() {
  const rows: number[][] = [];
  for (let row = 4; row >= 0; row--) {
    const base = row * 10 + 1;
    const cells = Array.from({ length: 10 }, (_, index) => base + index);
    rows.push(row % 2 === 1 ? cells.reverse() : cells);
  }
  return rows.flat();
}

const cells = visualCells();

export function GameBoard({ board, players }: { board: LadderMap; players: Player[] }) {
  return <div className="board-shell" aria-label="Papan permainan 50 kotak">
    <div className="board-grid">{cells.map((cell) => {
      const destination = board[cell];
      const isLadder = destination && destination > cell;
      return <div className="board-cell" key={cell} data-special={destination ? isLadder ? "ladder" : "snake" : undefined}>
        <span className="cell-number">{cell}</span>
        {destination && <span className="transport" title={`${isLadder ? "Tangga" : "Ular"} menuju ${destination}`}>{isLadder ? "🪜" : "🐍"}<small>{destination}</small></span>}
        <div className="tokens">{players.filter((player) => player.position === cell).map((player, index) => <motion.span layoutId={`token-${player.id}`} transition={{ type: "spring", stiffness: 180, damping: 18 }} key={player.id} className="token" style={{ background: player.color, zIndex: 10 + index }} title={player.name}>{player.avatar}</motion.span>)}</div>
      </div>;
    })}</div>
  </div>;
}
