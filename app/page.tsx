"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";

type Character = {
  id: "birb" | "pip" | "toobins" | "zen";
  name: string;
  image: string;
  tint: string;
  glow: string;
};

const CHARACTERS: Character[] = [
  { id: "birb", name: "Birb", image: "/bird.png", tint: "from-[#5a3f34]/85 via-[#724d3b]/65 to-[#1b130f]/95", glow: "shadow-[0_0_40px_rgba(182,146,114,0.22)]" },
  { id: "pip", name: "Pip", image: "/pip.png", tint: "from-[#6e4a37]/85 via-[#8b5a40]/65 to-[#1d130f]/95", glow: "shadow-[0_0_40px_rgba(220,164,128,0.22)]" },
  { id: "toobins", name: "Toobins", image: "/toobins.png", tint: "from-[#655042]/85 via-[#7d6451]/65 to-[#1e1712]/95", glow: "shadow-[0_0_40px_rgba(207,188,165,0.22)]" },
  { id: "zen", name: "Zen", image: "/zen.png", tint: "from-[#704534]/85 via-[#92563f]/65 to-[#1b120d]/95", glow: "shadow-[0_0_40px_rgba(226,158,114,0.22)]" },
];

const cn = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(" ");

function CharacterArt({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  return <img src={src} alt={alt} className={className} />;
}

/* ── Custom easing: fast start, smooth deceleration ── */
function easeOutExpo(t: number): number {
  return t === 1 ? 1 : 1 - Math.pow(2, -8 * t);
}

type LogEntry = {
  picks: string[];
  landed: string;
  result: "hit" | "miss";
};

/* ── Play Log Component ── */
function PlayLog({ log, onReset }: { log: LogEntry[]; onReset: () => void }) {
  if (log.length === 0) return null;

  const wins = log.filter((l) => l.result === "hit").length;
  const losses = log.length - wins;

  return (
    <div className="mt-5 rounded-[1.7rem] border border-[#f0dcc6]/10 bg-[linear-gradient(180deg,rgba(255,248,240,0.04),rgba(14,8,6,0.42))] p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <div className="text-xs uppercase tracking-[0.18em] text-white/45">Play History</div>
          <div className="mt-1 flex items-center gap-2 text-lg font-black">
            <span className="text-emerald-400">{wins}W</span>
            <span className="text-white/20">·</span>
            <span className="text-white/50">{losses}L</span>
            <span className="text-white/20">·</span>
            <span className="text-sm font-semibold text-white/30">{log.length} total</span>
          </div>
        </div>
        <button
          onClick={onReset}
          className="rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold text-white/50 transition hover:border-white/30 hover:text-white/80"
        >
          Reset
        </button>
      </div>
      <div className="max-h-[12rem] space-y-1.5 overflow-y-auto pr-1">
        {[...log].reverse().map((entry, i) => (
          <div
            key={i}
            className={cn(
              "flex items-center justify-between rounded-2xl border px-4 py-2.5 text-sm",
              entry.result === "hit"
                ? "border-emerald-500/15 bg-emerald-500/[0.06]"
                : "border-white/5 bg-white/[0.02]"
            )}
          >
            <div className="flex items-center gap-3">
              <span className="min-w-[24px] text-[11px] text-white/25">#{log.length - i}</span>
              <span className="text-white/55">
                Picked {entry.picks.join(", ")}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-white/35">→ {entry.landed}</span>
              <span
                className={cn(
                  "text-[11px] font-bold uppercase tracking-[0.12em]",
                  entry.result === "hit" ? "text-emerald-400" : "text-white/30"
                )}
              >
                {entry.result === "hit" ? "HIT" : "MISS"}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Prism Component ── */
function HoloPrism({
  landed,
  selected,
  rotationDeg,
  isSpinning,
  spinPhase,
}: {
  landed: Character["id"];
  selected: Character["id"][];
  rotationDeg: number;
  isSpinning: boolean;
  spinPhase: "idle" | "spinning" | "done";
}) {
  return (
    <div className="relative flex h-[34rem] w-full items-center justify-center overflow-hidden">
      {/* Glow backgrounds */}
      <motion.div
        className="absolute h-[36rem] w-[36rem] rounded-full bg-[#7c5237]/20 blur-3xl"
        animate={isSpinning ? { scale: [1, 1.08, 1.02], opacity: [0.55, 0.82, 0.6] } : { scale: 1, opacity: 0.55 }}
        transition={{ duration: 2.15, ease: [0.12, 0.82, 0.18, 1] }}
      />
      <motion.div
        className="absolute h-[24rem] w-[24rem] rounded-full bg-[#d39a66]/10 blur-3xl"
        animate={isSpinning ? { scale: [1, 1.16, 1.02], opacity: [0.3, 0.55, 0.32] } : { scale: 1, opacity: 0.3 }}
        transition={{ duration: 2.15, ease: [0.12, 0.82, 0.18, 1] }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(255,242,226,0.12),transparent_16%),radial-gradient(circle_at_50%_86%,rgba(120,74,46,0.15),transparent_24%)]" />

      <AnimatePresence>
        {isSpinning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.28, 0.14, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.05, times: [0, 0.18, 0.56, 1] }}
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,245,233,0.18),transparent_24%)]"
          />
        )}
      </AnimatePresence>

      {/* 3D Prism — driven by rotationDeg from rAF */}
      <div className="relative flex items-center justify-center" style={{ perspective: "1700px" }}>
        <div
          className="relative h-[26rem] w-[26rem]"
          style={{
            transformStyle: "preserve-3d",
            transform: `rotateY(${rotationDeg}deg)`,
          }}
        >
          {CHARACTERS.map((face, index) => {
            const angle = index * 90;
            const isSelected = selected.includes(face.id);
            const isLanded = landed === face.id && spinPhase === "done";

            return (
              <div
                key={face.id}
                className="absolute h-[19.5rem] w-[14.25rem]"
                style={{
                  /* FIX: center with top/left + negative margin instead of
                     Tailwind -translate which gets overwritten by the inline transform */
                  top: "50%",
                  left: "50%",
                  marginTop: "-9.75rem",
                  marginLeft: "-7.125rem",
                  transform: `rotateY(${angle}deg) translateZ(120px)`,
                  transformStyle: "preserve-3d",
                  backfaceVisibility: "hidden",
                }}
              >
                <motion.div
                  animate={
                    isLanded ? { y: [-2, -12, -5], scale: [1, 1.04, 1.012] } : isSelected ? { y: [0, -3, 0] } : { y: 0 }
                  }
                  transition={isLanded ? { duration: 0.8, times: [0, 0.45, 1] } : isSelected ? { duration: 3.2, repeat: Infinity, ease: "easeInOut" } : { duration: 0.2 }}
                  className={cn(
                    "relative h-full w-full overflow-hidden rounded-[2rem] border bg-[linear-gradient(180deg,rgba(255,248,240,0.12),rgba(255,244,235,0.03)_18%,rgba(20,12,8,0.3)_100%)] backdrop-blur-2xl",
                    isSelected ? "border-[#e8c7a4]/30 ring-1 ring-[#e8c7a4]/22" : "border-[#d3b08b]/12",
                    face.glow,
                    isLanded && "shadow-[0_0_85px_rgba(238,205,166,0.2)]"
                  )}
                >
                  <div className={cn("absolute inset-0 bg-gradient-to-br opacity-95", face.tint)} />
                  <div className="absolute inset-[1px] rounded-[1.95rem] bg-[linear-gradient(180deg,rgba(255,248,240,0.18),rgba(255,246,238,0.03)_28%,rgba(16,10,7,0.22)_100%)]" />
                  <div className="absolute inset-[10px] rounded-[1.7rem] border border-[#f1dcc6]/10 bg-[linear-gradient(180deg,rgba(58,37,25,0.18),rgba(18,10,8,0.3))]" />
                  <motion.div
                    className="absolute -left-14 top-0 h-full w-28 rotate-12 bg-[#f6ddc4]/10 blur-2xl"
                    animate={isSpinning ? { x: [-12, 30, 96, 150], opacity: [0.1, 0.3, 0.22, 0.06] } : { x: 0, opacity: 0.08 }}
                    transition={isSpinning ? { duration: 1.1, ease: "easeOut" } : { duration: 0.3 }}
                  />

                  <div className="relative flex h-full flex-col items-center justify-center px-5 py-6">
                    <div className="mb-5 flex h-[11rem] w-[11rem] items-center justify-center rounded-[1.85rem] border border-[#f1dcc6]/12 bg-[radial-gradient(circle_at_top,rgba(160,110,72,0.28),rgba(35,22,16,0.18))] p-3 shadow-[inset_0_1px_0_rgba(255,245,234,0.08)] backdrop-blur-xl">
                      <CharacterArt src={face.image} alt={face.name} className="h-full w-full rounded-[1.15rem] object-cover mix-blend-lighten drop-shadow-[0_18px_35px_rgba(0,0,0,0.42)]" />
                    </div>
                    <div className="rounded-full border border-[#f1dfc9]/12 bg-[linear-gradient(180deg,rgba(38,23,16,0.5),rgba(20,12,8,0.62))] px-5 py-2 text-xl font-black tracking-tight text-[#fff8ef] shadow-[inset_0_1px_0_rgba(255,245,234,0.08)]">
                      {face.name}
                    </div>
                  </div>

                  {isSelected && (
                    <div className="absolute right-3 top-3 rounded-full border border-[#f1ddc6]/16 bg-[#f0dcc6]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#fff6ed] backdrop-blur-md">
                      Selected
                    </div>
                  )}

                  {isLanded && <div className="absolute inset-0 rounded-[2rem] ring-2 ring-[#f2debf]/70" />}
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Floor shadow */}
      <motion.div
        className="pointer-events-none absolute bottom-12 h-16 w-[24rem] rounded-full bg-black/45 blur-2xl"
        animate={isSpinning ? { scaleX: [1, 1.08, 1], opacity: [0.42, 0.58, 0.48] } : { scaleX: 1, opacity: 0.42 }}
        transition={{ duration: 2.05, ease: [0.12, 0.82, 0.18, 1] }}
      />
    </div>
  );
}

export default function Page() {
  const [deposit, setDeposit] = useState("1000");
  const [selected, setSelected] = useState<Character["id"][]>(["birb"]);
  const [spinning, setSpinning] = useState(false);
  const [spinPhase, setSpinPhase] = useState<"idle" | "spinning" | "done">("idle");
  const [landed, setLanded] = useState<Character["id"]>("birb");
  const [result, setResult] = useState<null | "hit" | "miss">(null);
  const [flash, setFlash] = useState(false);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [log, setLog] = useState<LogEntry[]>([]);

  const animRef = useRef<number | null>(null);
  const rotRef = useRef(0);

  const depositNum = Math.max(0, Number(deposit) || 0);

  /* ── Idle slow rotation ── */
  useEffect(() => {
    if (spinning || spinPhase === "done") return;
    let raf: number;
    let last = performance.now();
    function idleSpin(now: number) {
      const dt = now - last;
      last = now;
      rotRef.current += dt * 0.012;
      setRotationDeg(rotRef.current);
      raf = requestAnimationFrame(idleSpin);
    }
    raf = requestAnimationFrame(idleSpin);
    return () => cancelAnimationFrame(raf);
  }, [spinning, spinPhase]);

  /* ── Resume idle after landing ── */
  useEffect(() => {
    if (spinPhase !== "done") return;
    const timer = setTimeout(() => setSpinPhase("idle"), 3500);
    return () => clearTimeout(timer);
  }, [spinPhase]);

  useEffect(() => {
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  function togglePick(id: Character["id"]) {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.length === 1 ? prev : prev.filter((x) => x !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  }

  /* ── Spin: fast start → smooth deceleration via rAF ── */
  const spin = useCallback(() => {
    if (spinning) return;

    const next = CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];
    const landedIndex = CHARACTERS.findIndex((c) => c.id === next.id);

    setResult(null);
    setFlash(false);
    setLanded(next.id);
    setSpinning(true);
    setSpinPhase("spinning");

    const fullSpins = 3 + Math.floor(Math.random() * 2);
    const targetFaceAngle = landedIndex * 90;
    const startDeg = rotRef.current;
    const currentMod = ((startDeg % 360) + 360) % 360;
    const targetDeg = startDeg - currentMod + fullSpins * 360 + targetFaceAngle;
    const totalDelta = targetDeg - startDeg;

    const duration = 3200;
    const startTime = performance.now();
    const flashTime = duration * 0.85;
    let flashed = false;

    function animate(now: number) {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      const eased = easeOutExpo(t);
      const current = startDeg + totalDelta * eased;
      rotRef.current = current;
      setRotationDeg(current);

      if (!flashed && elapsed >= flashTime) {
        flashed = true;
        setFlash(true);
        setTimeout(() => setFlash(false), 300);
      }

      if (t < 1) {
        animRef.current = requestAnimationFrame(animate);
      } else {
        rotRef.current = targetDeg;
        setRotationDeg(targetDeg);
        setSpinning(false);
        setSpinPhase("done");
        const isHit = selected.includes(next.id);
        setResult(isHit ? "hit" : "miss");
        setLog((prev) => [
          ...prev,
          {
            picks: selected.map((s) => CHARACTERS.find((c) => c.id === s)?.name ?? s),
            landed: next.name,
            result: isHit ? "hit" : "miss",
          },
        ]);
      }
    }

    if (animRef.current) cancelAnimationFrame(animRef.current);
    animRef.current = requestAnimationFrame(animate);
  }, [spinning, selected]);

  function resetLog() {
    setLog([]);
    setResult(null);
  }

  const hitChance = selected.length === 1 ? "25%" : selected.length === 2 ? "50%" : "75%";
  const goldRate = selected.length === 1 ? "4.40x" : selected.length === 2 ? "2.05x" : "1.20x";

  return (
    <div className="min-h-screen overflow-hidden bg-[#090605] text-white">
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_70%_25%,rgba(130,82,52,0.28),transparent_24%),radial-gradient(circle_at_78%_50%,rgba(179,120,76,0.18),transparent_16%),radial-gradient(circle_at_50%_110%,rgba(255,244,232,0.06),transparent_20%)]" />
      <div className="fixed inset-0 bg-[linear-gradient(180deg,rgba(7,4,3,0.14),rgba(9,5,4,0.58)_45%,rgba(5,3,2,0.95)_100%)]" />
      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col px-6 py-6 md:px-10">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <img src="/logo.png" alt="birb" className="h-7 w-auto object-contain md:h-9" />
            </div>
            <div className="inline-flex rounded-full border border-[#f0dcc6]/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-white/70">
              Cube Concept
            </div>
          </div>
          <div className="hidden items-center gap-3 md:flex">
            <div className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-200">
              SOL: F8ow...Pepn
            </div>
            <button className="rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500">
              Disconnect
            </button>
          </div>
        </header>

        <section className="grid flex-1 items-center gap-10 py-8 lg:grid-cols-[1.08fr_0.92fr] lg:py-12">
          <div className="order-2 lg:order-1">
            <div className="mb-6 max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-red-400/20 bg-red-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-red-100/80">
                Premium playtest concept
              </div>
              <h1 className="text-4xl font-black leading-[0.95] tracking-tight md:text-6xl">
                Predict the landing.
                <span className="block bg-gradient-to-r from-white via-[#f8e7d4] to-[#d4a06c] bg-clip-text text-transparent">
                  Keep your BIRB.
                </span>
              </h1>
              <p className="mt-4 max-w-xl text-base leading-7 text-white/70 md:text-lg">
                Pick 1–3 faces, spin the prism, and earn Gold when your prediction hits. This is a front-end playtest concept with your uploaded art wired in.
              </p>
            </div>

            <div className="relative flex min-h-[30rem] items-center justify-center rounded-[2.25rem] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.05),rgba(255,255,255,0.02))] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_30px_90px_rgba(0,0,0,0.32)] backdrop-blur-xl">
              <AnimatePresence>
                {flash && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 0.55, 0] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.32, times: [0, 0.22, 1] }}
                    className="pointer-events-none absolute inset-0 rounded-[2.25rem] bg-[radial-gradient(circle_at_center,rgba(255,244,230,0.28),transparent_26%)]"
                  />
                )}
              </AnimatePresence>
              <HoloPrism
                isSpinning={spinning}
                spinPhase={spinPhase}
                landed={landed}
                selected={selected}
                rotationDeg={rotationDeg}
              />
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <div className="rounded-[2.2rem] border border-[#f0dcc6]/10 bg-[linear-gradient(180deg,rgba(255,248,240,0.06),rgba(255,244,235,0.025))] p-6 text-white shadow-[0_24px_90px_rgba(0,0,0,0.38)] backdrop-blur-2xl md:p-7">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <div className="text-xs uppercase tracking-[0.2em] text-white/45">Entry Flow</div>
                  <div className="mt-1 text-2xl font-black tracking-tight">Simple. Guided. Fast.</div>
                </div>
                <div className="text-right text-sm text-white/50">Playtest</div>
              </div>

              <div className="rounded-[1.6rem] border border-[#f0dcc6]/10 bg-[linear-gradient(180deg,rgba(255,248,240,0.04),rgba(14,8,6,0.42))] p-4 shadow-[inset_0_1px_0_rgba(255,245,234,0.04)]">
                <label className="mb-2 block text-xs uppercase tracking-[0.18em] text-white/45">Deposit Amount</label>
                <div className="relative">
                  <input
                    value={deposit}
                    onChange={(e) => setDeposit(e.target.value.replace(/[^\d]/g, ""))}
                    className="h-14 w-full rounded-2xl border border-[#f0dcc6]/10 bg-white/5 px-4 pr-20 text-xl font-bold text-white outline-none"
                    placeholder="1000"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-white/60">BIRB</div>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                {CHARACTERS.map((character) => {
                  const active = selected.includes(character.id);
                  return (
                    <button
                      key={character.id}
                      onClick={() => togglePick(character.id)}
                      className={cn(
                        "group relative overflow-hidden rounded-[1.6rem] border p-3 text-left transition-all duration-200 shadow-[0_14px_40px_rgba(0,0,0,0.22)]",
                        active ? "border-[#edd7bc]/28 bg-[#f0dcc6]/10" : "border-[#f0dcc6]/10 bg-[linear-gradient(180deg,rgba(255,248,240,0.03),rgba(18,10,8,0.34))] hover:bg-[#f0dcc6]/[0.06]"
                      )}
                    >
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.14),transparent_28%)]" />
                      <div className="relative flex items-center gap-3">
                        <div className="flex h-16 w-16 items-center justify-center rounded-[1.25rem] border border-[#f0dcc6]/12 bg-[radial-gradient(circle_at_top,rgba(142,95,61,0.24),rgba(28,17,12,0.34))] p-2 shadow-[inset_0_1px_0_rgba(255,245,234,0.06)] backdrop-blur-md">
                          <CharacterArt src={character.image} alt={character.name} className="h-full w-full rounded-xl object-cover mix-blend-lighten" />
                        </div>
                        <div>
                          <div className="text-base font-bold">{character.name}</div>
                          <div className="text-xs uppercase tracking-[0.18em] text-white/55">
                            {active ? "Selected" : "Tap to select"}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 grid gap-3 md:grid-cols-3">
                {[
                  { label: "Hit Chance", value: hitChance },
                  { label: "Gold Rate", value: goldRate },
                  { label: "Deposit", value: `${depositNum || 0} BIRB` },
                ].map((item) => (
                  <div key={item.label} className="rounded-[1.3rem] border border-[#f0dcc6]/10 bg-[linear-gradient(180deg,rgba(255,248,240,0.05),rgba(255,244,235,0.02))] p-4 shadow-[0_12px_30px_rgba(0,0,0,0.18)]">
                    <div className="text-xs uppercase tracking-[0.18em] text-white/45">{item.label}</div>
                    <div className="mt-2 text-2xl font-black">{item.value}</div>
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-[1.5rem] border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-100">
                Principal returned at month end. You are risking conversion efficiency, not deposited BIRB.
              </div>

              <button
                onClick={spin}
                disabled={spinning}
                className="mt-5 h-14 w-full rounded-2xl bg-red-600 text-base font-bold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {spinning ? "Spinning..." : "Spin the Prism"}
              </button>

              {result && (
                <div className={cn("mt-5 rounded-[1.7rem] border p-5", result === "hit" ? "border-emerald-400/25 bg-emerald-500/10" : "border-white/10 bg-white/5")}>
                  <div className="text-xs uppercase tracking-[0.18em] text-white/45">Outcome</div>
                  <div className="mt-2 text-3xl font-black">{result === "hit" ? "Hit. Gold earned." : "Miss. No Gold this round."}</div>
                  <div className="mt-3 text-sm leading-6 text-white/65">
                    The prism landed on {CHARACTERS.find((c) => c.id === landed)?.name}. {result === "hit" ? "Your pick matched." : "Your pick missed."}
                  </div>
                </div>
              )}

              <PlayLog log={log} onReset={resetLog} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
