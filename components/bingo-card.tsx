"use client"

import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { useEffect, useState } from "react"

type Props = {
  board?: string[]
  marked?: Set<number>
  onToggle?: (index: number) => void
  lastDraw?: string
}

const DEFAULT_BOARD = [
  "sup guys",
  "samsung",
  "história do violino/piano/guitarra/flauta",
  "coréia do sul",
  "in english please",
  "quando eu era gerente",
  "fiz a primeira homepage do itaú",
  "vamos abrir o w3schools",
  "xingar quem chega atrasado",
]

export default function BingoCard({
  board = DEFAULT_BOARD,
  marked = new Set<number>(),
  onToggle = () => {},
  lastDraw,
}: Props) {
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  // Renderização de fallback durante hidratação
  if (!isClient) {
    return (
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {Array.from({ length: 9 }).map((_, i) => (
          <div
            key={i}
            className="min-h-[74px] rounded-md border border-zinc-200/70 bg-white/80 p-2 sm:min-h-[88px] animate-pulse"
          >
            <div className="h-4 bg-zinc-200 rounded mb-2"></div>
            <div className="h-3 bg-zinc-200 rounded w-3/4"></div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-3">
      {board.map((text, i) => {
        const isMarked = marked.has(i)
        const isHot = lastDraw === text
        return (
          <motion.button
            key={text + i}
            whileTap={{ scale: 0.98 }}
            whileHover={{ y: -1 }}
            onClick={() => onToggle(i)}
            aria-pressed={isMarked}
            aria-label={`Marcar "${text}"`}
            className={cn(
              "relative min-h-[74px] rounded-md border p-2 text-left text-sm transition-colors break-words sm:min-h-[88px]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600",
              isMarked
                ? "border-emerald-300 bg-emerald-600 text-white shadow-sm"
                : "border-zinc-200/70 bg-white/80 hover:bg-emerald-50/60 dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:bg-emerald-950/30"
            )}
          >
            <span className="block leading-snug">{text}</span>

            {isMarked && (
              <motion.span
                layoutId={"glow-" + i}
                className="pointer-events-none absolute inset-0 rounded-md ring-2 ring-white/40"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.15 }}
              />
            )}

            {isHot && !isMarked && (
              <span
                className="pointer-events-none absolute -inset-0.5 -z-10 animate-pulse rounded-lg bg-emerald-300/20 blur-[2px] dark:bg-emerald-600/10"
                aria-hidden="true"
              />
            )}
          </motion.button>
        )
      })}
    </div>
  )
}