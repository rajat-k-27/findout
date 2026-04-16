"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";

export default function FallingItem({ item, onTap, paused }) {
  const [imgError, setImgError] = useState(false);

  const handlePointerDown = (event) => {
    event.preventDefault();
    onTap(item);
  };

  const baseClasses =
    "absolute -translate-x-1/2 -translate-y-1/2 touch-manipulation select-none";

  if (item.type === "heart") {
    return (
      <motion.button
        type="button"
        aria-label="Catch heart"
        onPointerDown={handlePointerDown}
        className={`${baseClasses} text-4xl`}
        style={{ left: `${item.x}%`, top: `${item.y}svh` }}
        whileTap={{ scale: 0.82 }}
        animate={paused ? { scale: 1 } : { scale: [1, 1.08, 1] }}
        transition={{ duration: 0.9, repeat: paused ? 0 : Infinity }}
      >
        ❤️
      </motion.button>
    );
  }

  if (item.type === "image") {
    return (
      <motion.button
        type="button"
        aria-label="Catch funny image"
        onPointerDown={handlePointerDown}
        className={`${baseClasses} overflow-hidden rounded-2xl border-2 border-white/35 bg-slate-800 shadow-lg`}
        style={{
          left: `${item.x}%`,
          top: `${item.y}svh`,
          width: `${item.size}px`,
          height: `${item.size}px`,
        }}
        whileTap={{ scale: 0.86, rotate: [-4, 4, -3, 0] }}
      >
        {!imgError ? (
          <Image
            src={item.asset}
            alt="Funny memory"
            fill
            sizes="96px"
            className="object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <span className="text-3xl">😂</span>
        )}
      </motion.button>
    );
  }

  return (
    <motion.button
      type="button"
      aria-label="Open voice note"
      onPointerDown={handlePointerDown}
      className={`${baseClasses} flex items-center justify-center rounded-full border border-cyan-100/70 bg-cyan-300/30 text-3xl shadow-[0_0_26px_rgba(45,212,191,0.75)]`}
      style={{
        left: `${item.x}%`,
        top: `${item.y}svh`,
        width: `${item.size}px`,
        height: `${item.size}px`,
      }}
      whileTap={{ scale: 0.85 }}
      animate={
        paused
          ? { boxShadow: "0 0 26px rgba(45,212,191,0.75)" }
          : {
              boxShadow: [
                "0 0 14px rgba(45,212,191,0.45)",
                "0 0 34px rgba(45,212,191,0.9)",
                "0 0 14px rgba(45,212,191,0.45)",
              ],
            }
      }
      transition={{ duration: 1.2, repeat: paused ? 0 : Infinity }}
    >
      🎧
    </motion.button>
  );
}
