"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import FallingItem from "./FallingItem";
import ScoreBoard from "./ScoreBoard";
import VoiceOverlay from "./VoiceOverlay";
import {
  funnyImages,
  funnyMessageByImage,
  funnyMessages,
  voiceNotes,
} from "@/data/gameData";

const GAME_DURATION = 60;
const MAX_ITEMS = 8;
const PHOTO_MOMENT_MS = 2000;

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function buildItem(id) {
  const roll = Math.random();
  const x = Math.random() * 84 + 8;

  if (roll < 0.62) {
    return {
      id,
      type: "heart",
      x,
      y: -8,
      speed: Math.random() * 24 + 33,
      size: 52,
    };
  }

  if (roll < 0.94) {
    return {
      id,
      type: "image",
      x,
      y: -10,
      speed: Math.random() * 18 + 25,
      size: 78,
      asset: pickRandom(funnyImages),
    };
  }

  return {
    id,
    type: "voice",
    x,
    y: -10,
    speed: Math.random() * 12 + 20,
    size: 66,
  };
}

function scoreMessage(score) {
  if (score < 10) return "hmm... do you even love me? 🤨";
  if (score <= 20) return "okay okay I see effort 😌";
  return "damn... you really love me ❤️";
}

export default function GameCanvas() {
  const [phase, setPhase] = useState("ready");
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [items, setItems] = useState([]);
  const [floatingHearts, setFloatingHearts] = useState([]);
  const [funnyPopup, setFunnyPopup] = useState(null);
  const [photoMoment, setPhotoMoment] = useState(null);
  const [paused, setPaused] = useState(false);
  const [voiceOverlay, setVoiceOverlay] = useState({ open: false, src: "" });
  const [showFinalImage, setShowFinalImage] = useState(true);

  const idRef = useRef(0);
  const movementRef = useRef(null);
  const countdownRef = useRef(null);
  const spawnRef = useRef(null);
  const finalMusicRef = useRef(null);

  const canRunLoops = phase === "playing" && !paused;
  const gameOver = phase === "playing" && timeLeft <= 0;

  const startGame = () => {
    setPhase("playing");
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setItems([]);
    setFloatingHearts([]);
    setFunnyPopup(null);
    setPhotoMoment(null);
    setPaused(false);
    setVoiceOverlay({ open: false, src: "" });
  };

  const finishGame = () => {
    setPhase("result");
    setPaused(false);
    setPhotoMoment(null);
    setVoiceOverlay({ open: false, src: "" });
    setItems([]);
  };

  useEffect(() => {
    if (!gameOver) return;
    const timeoutId = setTimeout(() => {
      finishGame();
    }, 0);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [gameOver]);

  useEffect(() => {
    if (!canRunLoops || gameOver) return;

    let last = performance.now();

    const tick = (now) => {
      const delta = (now - last) / 1000;
      last = now;

      setItems((prev) => {
        return prev
          .map((item) => ({ ...item, y: item.y + item.speed * delta }))
          .filter((item) => item.y < 110);
      });

      movementRef.current = requestAnimationFrame(tick);
    };

    movementRef.current = requestAnimationFrame(tick);

    return () => {
      if (movementRef.current) {
        cancelAnimationFrame(movementRef.current);
      }
    };
  }, [canRunLoops, gameOver]);

  useEffect(() => {
    if (!canRunLoops || gameOver) return;

    spawnRef.current = setInterval(() => {
      setItems((prev) => {
        if (prev.length >= MAX_ITEMS) return prev;
        return [...prev, buildItem(idRef.current++)];
      });
    }, 430);

    return () => {
      clearInterval(spawnRef.current);
    };
  }, [canRunLoops, gameOver]);

  useEffect(() => {
    if (!canRunLoops || gameOver) return;

    countdownRef.current = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 0.1));
    }, 100);

    return () => {
      clearInterval(countdownRef.current);
    };
  }, [canRunLoops, gameOver]);

  const showFloatingHeart = (x, y) => {
    const id = Date.now() + Math.random();
    const floating = { id, x, y };
    setFloatingHearts((prev) => [...prev, floating]);

    setTimeout(() => {
      setFloatingHearts((prev) => prev.filter((heart) => heart.id !== id));
    }, 700);
  };

  const handleFunnyPopup = (asset) => {
    const popup = {
      id: Date.now(),
      text: funnyMessageByImage[asset] || pickRandom(funnyMessages),
    };

    setFunnyPopup(popup);
    setTimeout(() => {
      setFunnyPopup((current) => (current?.id === popup.id ? null : current));
    }, 900);

    return popup.text;
  };

  const showPhotoMoment = (asset, text) => {
    const moment = {
      id: Date.now(),
      asset,
      text,
    };

    setPaused(true);
    setPhotoMoment(moment);

    setTimeout(() => {
      setPhotoMoment((current) => (current?.id === moment.id ? null : current));
      setPaused(false);
    }, PHOTO_MOMENT_MS);
  };

  const handleItemTap = (item) => {
    if (phase !== "playing") return;

    setItems((prev) => prev.filter((current) => current.id !== item.id));

    if (item.type === "heart") {
      setScore((prev) => prev + 1);
      showFloatingHeart(item.x, item.y);
      return;
    }

    if (item.type === "image") {
      const text = handleFunnyPopup(item.asset);
      showPhotoMoment(item.asset, text);
      return;
    }

    setPaused(true);
    setVoiceOverlay({ open: true, src: pickRandom(voiceNotes) });
  };

  const closeVoiceOverlay = () => {
    setVoiceOverlay({ open: false, src: "" });
    setPaused(false);
  };

  useEffect(() => {
    if (phase !== "final") return;
    const music = finalMusicRef.current;
    if (!music) return;

    music.volume = 0.2;
    const playPromise = music.play();
    if (playPromise?.catch) {
      playPromise.catch(() => {});
    }

    return () => {
      music.pause();
      music.currentTime = 0;
    };
  }, [phase]);

  const resultText = useMemo(() => scoreMessage(score), [score]);

  return (
    <main className="relative h-svh w-full overflow-hidden bg-[radial-gradient(circle_at_20%_10%,rgba(250,204,21,0.24),transparent_42%),radial-gradient(circle_at_88%_18%,rgba(16,185,129,0.22),transparent_40%),linear-gradient(180deg,#081223_0%,#101a2f_55%,#1d1230_100%)] text-white">
      <div className="pointer-events-none absolute -left-16 top-20 h-52 w-52 rounded-full bg-fuchsia-400/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-20 h-64 w-64 rounded-full bg-emerald-300/10 blur-3xl" />

      <ScoreBoard score={score} timeLeft={timeLeft} />

      <section className="relative h-full w-full touch-manipulation">
        {phase === "playing" &&
          items.map((item) => (
            <FallingItem
              key={item.id}
              item={item}
              paused={paused}
              onTap={handleItemTap}
            />
          ))}

        <AnimatePresence>
          {floatingHearts.map((heart) => (
            <motion.p
              key={heart.id}
              className="pointer-events-none absolute z-40 font-black text-2xl text-rose-200"
              style={{ left: `${heart.x}%`, top: `${heart.y}svh` }}
              initial={{ opacity: 0.25, y: 12, scale: 0.7 }}
              animate={{ opacity: 1, y: -22, scale: 1.1 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              +1 ❤️
            </motion.p>
          ))}
        </AnimatePresence>

        <AnimatePresence>
          {funnyPopup && phase === "playing" ? (
            <motion.div
              key={funnyPopup.id}
              className="absolute left-1/2 top-24 z-40 -translate-x-1/2 rounded-2xl border border-white/25 bg-white/90 px-4 py-2 text-sm font-bold text-slate-900 shadow-xl"
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1, x: [0, -4, 4, -2, 0] }}
              exit={{ y: -8, opacity: 0 }}
              transition={{ duration: 0.45 }}
            >
              {funnyPopup.text}
            </motion.div>
          ) : null}
        </AnimatePresence>

        <AnimatePresence>
          {photoMoment && phase === "playing" ? (
            <motion.div
              key={photoMoment.id}
              className="absolute inset-0 z-45 flex items-center justify-center bg-black/45 px-6 backdrop-blur-[2px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.15, 1, 1, 0.9] }}
              exit={{ opacity: 0 }}
              transition={{ duration: PHOTO_MOMENT_MS / 1000, ease: "easeInOut" }}
            >
              <motion.div
                className="w-full max-w-[18rem] rounded-3xl border border-white/25 bg-slate-900/95 p-3 shadow-2xl"
                initial={{ scale: 0.86, rotate: -2, y: 16 }}
                animate={{ scale: [0.86, 1.03, 1], rotate: [-2, 1, 0], y: [16, -2, 0] }}
                exit={{ scale: 0.94, opacity: 0 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
              >
                <motion.div
                  className="relative h-52 w-full overflow-hidden rounded-2xl border border-white/15"
                  animate={{ scale: [1, 1.08, 1.02], rotate: [0, 0.6, 0] }}
                  transition={{ duration: PHOTO_MOMENT_MS / 1000, ease: "easeInOut" }}
                >
                  <Image
                    src={photoMoment.asset}
                    alt="Caught moment"
                    fill
                    sizes="288px"
                    className="object-cover"
                  />
                </motion.div>
                <motion.p
                  className="mt-3 rounded-xl bg-white/92 px-3 py-2 text-center text-sm font-bold text-slate-900"
                  animate={{ x: [0, -4, 4, -2, 0], opacity: [0.7, 1, 1] }}
                  transition={{ duration: 0.45 }}
                >
                  {photoMoment.text}
                </motion.p>
                {/* <motion.div
                  className="pointer-events-none absolute -top-2 -right-2 rounded-full bg-amber-300 px-2 py-1 text-[10px] font-black text-slate-900"
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: [0.6, 1.15, 1], opacity: [0, 1, 1] }}
                  transition={{ duration: 0.35, delay: 0.1 }}
                >
                  Caught 📸
                </motion.div> */}
              </motion.div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <AnimatePresence>
          {phase === "ready" ? (
            <motion.div
              className="absolute inset-0 z-40 flex items-center justify-center bg-black/55 px-6 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="w-full max-w-sm rounded-3xl border border-white/25 bg-slate-900/90 p-6 text-center shadow-2xl">
                <p className="text-sm uppercase tracking-[0.2em] text-amber-200/80">Mini game</p>
                <h1 className="mt-2 text-3xl font-black">Catch the Hearts Wiggaaa❤️</h1>
                <p className="mt-3 text-sm text-slate-200/85">
                  Tap hearts, Catch pictures, and listen when a voice orb appears.
                  <br />
                   <span className="text-amber-300">Made with love from Nigga </span>
                </p>
                <button
                  type="button"
                  onClick={startGame}
                  className="mt-6 w-full rounded-2xl bg-amber-300 py-3 text-base font-black text-slate-900 active:scale-[0.98]"
                >
                  Start 60s Challenge
                </button>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <AnimatePresence>
          {phase === "result" || gameOver ? (
            <motion.div
              className="absolute inset-0 z-40 flex items-center justify-center bg-black/70 px-6 backdrop-blur-md"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="w-full max-w-sm rounded-3xl border border-white/20 bg-slate-900/95 p-6 text-center"
                initial={{ scale: 0.94, y: 20, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
              >
                <p className="text-sm text-amber-200">Time is up</p>
                <h2 className="mt-2 text-3xl font-black">{score} hearts</h2>
                <p className="mt-4 text-lg font-semibold text-white/95">{resultText}</p>
                <button
                  type="button"
                  onClick={() => setPhase("final")}
                  className="mt-6 w-full rounded-2xl bg-emerald-300 py-3 font-black text-emerald-950 active:scale-[0.98]"
                >
                  Continue
                </button>
                <button
                  type="button"
                  onClick={startGame}
                  className="mt-3 w-full rounded-2xl border border-white/30 py-3 font-semibold text-white/90"
                >
                  Play again
                </button>
              </motion.div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <AnimatePresence>
          {phase === "final" ? (
            <motion.div
              className="absolute inset-0 z-40 flex items-center justify-center bg-black/65 px-6 backdrop-blur-md"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="w-full max-w-sm rounded-3xl border border-amber-100/25 bg-linear-to-b from-slate-900 to-slate-800 p-6 text-center"
                initial={{ y: 18, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.35 }}
              >
                <p className="text-3xl">💛</p>
                <h3 className="mt-3 text-2xl font-black">I was just kidding...</h3>
                <p className="mt-3 text-base leading-relaxed text-amber-100/90">
                  you already have all my love 💛
                </p>

                {showFinalImage ? (
                  <div className="relative mx-auto mt-5 h-40 w-40 overflow-hidden rounded-2xl border border-white/20">
                    <Image
                      src={funnyImages[0]}
                      alt="Cute memory"
                      fill
                      sizes="160px"
                      className="object-cover"
                      onError={() => setShowFinalImage(false)}
                    />
                  </div>
                ) : (
                  <p className="mt-5 text-4xl">🥰</p>
                )}

                <button
                  type="button"
                  onClick={startGame}
                  className="mt-6 w-full rounded-2xl bg-amber-300 py-3 font-black text-slate-900 active:scale-[0.98]"
                >
                  Play One More Round
                </button>

                <audio ref={finalMusicRef} src="/audio/bg.mp3" loop />
              </motion.div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <VoiceOverlay
          open={voiceOverlay.open}
          src={voiceOverlay.src}
          onClose={closeVoiceOverlay}
          onEnded={closeVoiceOverlay}
        />
      </section>
    </main>
  );
}
