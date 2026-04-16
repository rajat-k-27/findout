"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export default function VoiceOverlay({ open, src, onClose, onEnded }) {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !open || !src) return;

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);

    audio.currentTime = 0;
    audio.volume = 0.9;

    const playPromise = audio.play();
    if (playPromise?.catch) {
      playPromise.catch(() => {
        setIsPlaying(false);
      });
    }

    return () => {
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
    };
  }, [open, src]);

  const togglePlayback = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  return (
    <AnimatePresence>
      {open && src ? (
        <motion.div
          className="absolute inset-0 z-50 flex items-center justify-center bg-black/65 p-5 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <motion.div
            className="w-full max-w-xs rounded-3xl border border-emerald-200/40 bg-slate-900/95 p-6 text-center shadow-2xl"
            initial={{ y: 24, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 16, opacity: 0, scale: 0.98 }}
          >
            <motion.div
              className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-400/20 text-3xl"
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}
            >
              🎧
            </motion.div>
            <h2 className="text-lg font-bold text-white">Listen to this 🎧</h2>
            <p className="mt-2 text-sm text-emerald-100/80">
              Quick pause. This one is from the heart.
            </p>

            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={togglePlayback}
                className="rounded-full bg-emerald-300 px-5 py-2 text-sm font-bold text-slate-900 active:scale-95"
              >
                {isPlaying ? "Pause" : "Play"}
              </button>
              <button
                type="button"
                onClick={() => {
                  const audio = audioRef.current;
                  if (audio) {
                    audio.pause();
                  }
                  setIsPlaying(false);
                  onClose();
                }}
                className="rounded-full border border-white/25 px-5 py-2 text-sm font-semibold text-white/90 active:scale-95"
              >
                Close
              </button>
            </div>

            <audio
              ref={audioRef}
              src={src}
              onEnded={() => {
                setIsPlaying(false);
                onEnded();
              }}
            />
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
