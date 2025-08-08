"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import dynamic from "next/dynamic"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { PartyPopper, Play, Shuffle, RotateCcw, Sparkles, CheckCheck, History } from 'lucide-react'
import BingoCard from "@/components/bingo-card"

const Confetti = dynamic(() => import("react-confetti").then((m) => m.default), { ssr: false })

const PHRASES = [
  "sup guys",
  "samsung",
  "história do violino/piano/guitarra/flauta",
  "coréia do sul",
  "in english please",
  "quando eu era gerente",
  "fiz a primeira homepage do itaú",
  "vamos abrir o w3schools",
  "xingar quem chega atrasado",
  // 10 itens conforme solicitado
]

type Line = [number, number, number]
const LINES: Line[] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function useWindowSize() {
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [isClient, setIsClient] = useState(false)
  
  useEffect(() => {
    setIsClient(true)
    function onResize() {
      setSize({ width: window.innerWidth, height: window.innerHeight })
    }
    onResize()
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [])
  
  return { size, isClient }
}

export default function Page() {
  // Estados iniciais vazios para evitar hidratação
  const [board, setBoard] = useState<string[]>([])
  const [marked, setMarked] = useState<Set<number>>(new Set())
  const [pile, setPile] = useState<string[]>([])
  const [drawn, setDrawn] = useState<string[]>([])
  const [lastDraw, setLastDraw] = useState<string | null>(null)
  const [hasBingo, setHasBingo] = useState(false)
  const [isInitialized, setIsInitialized] = useState(false)

  const { size, isClient } = useWindowSize()

  // Inicialização dos estados após hidratação
  useEffect(() => {
    if (!isInitialized) {
      setBoard(shuffle(PHRASES).slice(0, 9))
      setPile(shuffle(PHRASES))
      setIsInitialized(true)
    }
  }, [isInitialized])

  const remaining = pile.length

  const checkBingo = useCallback(
    (nextMarked: Set<number>) => {
      for (const [a, b, c] of LINES) {
        if (nextMarked.has(a) && nextMarked.has(b) && nextMarked.has(c)) {
          return true
        }
      }
      return false
    },
    []
  )

  const toggleCell = useCallback(
    (i: number) => {
      if (hasBingo) return
      const next = new Set(marked)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      setMarked(next)
      if (checkBingo(next)) setHasBingo(true)
    },
    [marked, hasBingo, checkBingo]
  )

  const drawNext = useCallback(() => {
    if (pile.length === 0 || hasBingo) return
    const next = pile[0]
    const rest = pile.slice(1)
    setPile(rest)
    setDrawn((d) => [next, ...d])
    setLastDraw(next)

    // Auto-mark if present on the board
    const indices = board
      .map((v, i) => (v === next ? i : -1))
      .filter((i) => i !== -1)

    if (indices.length > 0) {
      setMarked((prev) => {
        const merged = new Set(prev)
        indices.forEach((i) => merged.add(i))
        if (checkBingo(merged)) setHasBingo(true)
        return merged
      })
    }
  }, [pile, hasBingo, board, checkBingo])

  const newCard = useCallback(() => {
    const nextBoard = shuffle(PHRASES).slice(0, 9)
    setBoard(nextBoard)
    setMarked(new Set())
    setHasBingo(false)
    // Keep the draw state; or optionally reshuffle draws too:
  }, [])

  const resetAll = useCallback(() => {
    setMarked(new Set())
    setPile(shuffle(PHRASES))
    setDrawn([])
    setLastDraw(null)
    setHasBingo(false)
  }, [])

  useEffect(() => {
      if(hasBingo){
        const winSound = new Audio('/sounds/AudioAguia.mp3');
        winSound.play().catch(e => console.error("Error playing audio:", e));
      }
  }, [hasBingo]);

  // Renderização de loading enquanto não está inicializado
  if (!isClient || !isInitialized) {
    return (
      <main className="min-h-[100dvh] w-full bg-gradient-to-b from-zinc-50 to-emerald-50 dark:from-zinc-900 dark:to-emerald-950">
        <div className="mx-auto max-w-6xl px-4 py-8 md:py-12">
          <div className="flex items-center justify-center min-h-[50vh]">
            <div className="text-center">
              <Sparkles className="h-8 w-8 text-emerald-600 mx-auto mb-4" />
              <p className="text-lg font-medium">Carregando...</p>
            </div>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-[100dvh] w-full bg-gradient-to-b from-zinc-50 to-emerald-50 dark:from-zinc-900 dark:to-emerald-950">
      <div className="mx-auto max-w-6xl px-4 py-8 md:py-12">
        <header className="mb-6 flex flex-col items-start gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-emerald-600" aria-hidden />
              <h1 className="text-2xl font-semibold tracking-tight">Grottinha Bingo Game teste lallaa kmdjfkn</h1>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Clique em {'"'}Sortear{'"'} para começar. Complete uma linha, coluna ou diagonal para fazer Bingo!
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="rounded-full">
              {remaining} restantes
            </Badge>
            <Badge className="rounded-full bg-emerald-600 hover:bg-emerald-600 text-white">
              {marked.size}/9 marcados
            </Badge>
          </div>
        </header>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="border-emerald-100/60 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <CheckCheck className="h-5 w-5 text-emerald-600" aria-hidden />
                Seu Cartão
              </CardTitle>
              <CardDescription>Toque nos quadrinhos para marcar manualmente, ou use o sorteio automático.</CardDescription>
            </CardHeader>
            <CardContent>
              <BingoCard board={board} marked={marked} onToggle={toggleCell} lastDraw={lastDraw ?? undefined} />
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Button onClick={drawNext} disabled={remaining === 0 || hasBingo} className="bg-emerald-600 hover:bg-emerald-700">
                  <Play className="mr-2 h-4 w-4" aria-hidden />
                  Sortear
                </Button>
                <Button variant="outline" onClick={newCard}>
                  <Shuffle className="mr-2 h-4 w-4" aria-hidden />
                  Novo cartão
                </Button>
                <Button variant="ghost" onClick={resetAll}>
                  <RotateCcw className="mr-2 h-4 w-4" aria-hidden />
                  Reiniciar
                </Button>
              </div>

              <AnimatePresence>
                {lastDraw && !hasBingo ? (
                  <motion.div
                    key={lastDraw}
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ type: "spring", stiffness: 300, damping: 22 }}
                    className="mt-5 rounded-md border bg-white/70 p-3 backdrop-blur dark:bg-zinc-900/60"
                    role="status"
                    aria-live="polite"
                  >
                    <div className="flex items-center gap-2">
                      <History className="h-4 w-4 text-emerald-600" aria-hidden />
                      <span className="text-sm text-muted-foreground">Último sorteio:</span>
                    </div>
                    <div className="mt-1 text-base font-medium">{lastDraw}</div>
                  </motion.div>
                ) : null}
              </AnimatePresence>

              <AnimatePresence>
                {hasBingo ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ type: "spring", stiffness: 200, damping: 18 }}
                    className="mt-5 flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
                    role="alert"
                  >
                    <PartyPopper className="h-5 w-5" aria-hidden />
                    <span className="font-semibold">Bingo!</span>
                    <span className="text-sm opacity-90">Parabéns! Você completou uma linha, coluna ou diagonal.</span>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </CardContent>
          </Card>

          <Card className="border-emerald-100/60 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Sorteios</CardTitle>
              <CardDescription>Histórico de frases sorteadas (mais recente primeiro).</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="max-h-[360px] overflow-auto rounded-md border bg-white/60 p-2 backdrop-blur dark:bg-zinc-900/60">
                {drawn.length === 0 ? (
                  <div className="p-4 text-sm text-muted-foreground">Nada ainda — comece clicando em Sortear.</div>
                ) : (
                  <ul className="space-y-1">
                    {drawn.map((item, idx) => (
                      <li
                        key={item + idx}
                        className="flex items-center justify-between rounded-sm px-2 py-1.5 hover:bg-emerald-50/60 dark:hover:bg-emerald-950/30"
                      >
                        <span className="text-sm">{item}</span>
                        <Badge variant="outline" className="text-[10px]">
                          #{drawn.length - idx}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <Separator className="my-4" />
              <div>
                <p className="mb-2 text-sm text-muted-foreground">Possíveis frases deste jogo:</p>
                <div className="flex flex-wrap gap-2">
                  {PHRASES.map((p) => {
                    const used = drawn.includes(p)
                    return (
                      <Badge
                        key={p}
                        variant={used ? "secondary" : "outline"}
                        className={used ? "line-through opacity-70" : ""}
                      >
                        {p}
                      </Badge>
                    )
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Confetti overlay when bingo */}
      <AnimatePresence>
        {hasBingo ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none fixed inset-0 z-50"
            aria-hidden="true"
          >
            <Confetti width={size.width} height={size.height} numberOfPieces={320} recycle={false} tweenDuration={8000} />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </main>
  )
}