"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const INTRO_STORAGE_KEY = "st-circle-opening-v2";

type IntroStage = "burst" | "logo" | "tagline" | "events" | "exit";

const eventNames = [
  { name: "Music", color: "#FF6B58", symbol: "●" },
  { name: "Festivals", color: "#FFD84D", symbol: "✦" },
  { name: "Hackathons", color: "#8B5CF6", symbol: "</>" },
  { name: "Workshops", color: "#62DCC6", symbol: "◇" },
  { name: "Community", color: "#FFFFFF", symbol: "∞" },
];

export function OpeningAnimation({ onFinish }: { onFinish: () => void }) {
  const reduceMotion = useReducedMotion();
  const [isVisible, setIsVisible] = useState(true);
  const [stage, setStage] = useState<IntroStage>("burst");

  useEffect(() => {
    try {
      if (sessionStorage.getItem(INTRO_STORAGE_KEY) === "true") {
        setIsVisible(false);
        onFinish();
        return;
      }
    } catch {
      // Session storage can be unavailable in privacy modes.
    }

    setIsVisible(true);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const timers = [
      window.setTimeout(() => setStage("logo"), 1000),
      window.setTimeout(() => setStage("tagline"), 2000),
      window.setTimeout(() => setStage("events"), 3000),
      window.setTimeout(() => setStage("exit"), 4200),
      window.setTimeout(() => {
        try {
          sessionStorage.setItem(INTRO_STORAGE_KEY, "true");
        } catch {
          // The intro will still close without persistence.
        }
        setIsVisible(false);
        onFinish();
      }, 5000),
    ];

    return () => {
      timers.forEach(window.clearTimeout);
      document.body.style.overflow = previousOverflow;
    };
  }, [onFinish]);

  const finishBySkip = () => {
    try {
      sessionStorage.setItem(INTRO_STORAGE_KEY, "true");
    } catch {
      // The intro will still close without persistence.
    }
    setIsVisible(false);
    onFinish();
  };

  if (!isVisible) return null;

  const noMotion = reduceMotion ? 0 : undefined;

  return (
    <motion.div
      role="dialog"
      aria-label="st.CIRCLE opening experience"
      style={{ position: "fixed", inset: 0, width: "100vw", height: "100dvh" }}
      initial={{ opacity: 1 }}
      animate={{ opacity: stage === "exit" ? 0 : 1 }}
      transition={{ duration: stage === "exit" ? (noMotion ?? 0.8) : 0 }}
      className="z-[9999] overflow-hidden bg-[#080A1F] text-white"
    >
      <div className="absolute inset-0">
        <motion.div
          className="absolute -left-[18vw] top-[8%] h-[70vw] w-[70vw] max-h-[680px] max-w-[680px] rounded-full bg-[#7C3AED]/25 blur-[100px]"
          animate={reduceMotion ? undefined : { x: [0, 80, 20], y: [0, 40, -30], scale: [1, 1.12, 1] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute -right-[12vw] bottom-[-20%] h-[60vw] w-[60vw] max-h-[620px] max-w-[620px] rounded-full bg-[#FF6B58]/20 blur-[110px]"
          animate={reduceMotion ? undefined : { x: [0, -60, 0], y: [0, -50, 20] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute left-[58%] top-[-20%] h-[36vw] w-[36vw] max-h-[420px] max-w-[420px] rounded-full bg-[#62DCC6]/10 blur-[90px]"
          animate={reduceMotion ? undefined : { scale: [1, 1.25, 1] }}
          transition={{ duration: 3.5, repeat: Infinity }}
        />
      </div>

      <button
        type="button"
        onClick={finishBySkip}
        className="absolute right-4 top-4 z-[10000] pointer-events-auto rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] backdrop-blur-md transition-colors hover:border-white/50 hover:bg-white/15 sm:right-7 sm:top-6"
      >
        Skip Intro
      </button>

      <motion.div
        initial={{ scale: 0.1, opacity: 0, rotate: -18 }}
        animate={reduceMotion ? { scale: 1, opacity: 1 } : { scale: [0.1, 1.18, 1], opacity: [0, 1, 1], rotate: [-18, 7, 0] }}
        transition={{ duration: noMotion ?? 0.9, delay: noMotion ?? 0.05, ease: [0.16, 1, 0.3, 1] }}
        className="absolute left-[8%] top-[12%] h-28 w-28 sm:h-44 sm:w-44"
      >
        <div className="absolute inset-0 rounded-full border-[3px] border-[#8B5CF6]" />
        <div className="absolute inset-[12%] rounded-full border-2 border-[#FF6B58]" />
        <motion.div
          className="absolute left-1/2 top-1/2 h-4 w-4 rounded-full bg-[#FFD84D]"
          animate={reduceMotion ? undefined : { x: [-74, 74, -74], y: [-74, 74, -74] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }}
        />
      </motion.div>

      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={{ duration: noMotion ?? 0.8, ease: "easeOut" }}
        className="absolute right-[5%] top-[28%] h-1 w-[46%] origin-right bg-gradient-to-l from-[#FFD84D] via-[#FF6B58] to-transparent"
      />
      <motion.div
        initial={{ rotate: 35, scale: 0, opacity: 0 }}
        animate={{ rotate: 35, scale: 1, opacity: 1 }}
        transition={{ duration: noMotion ?? 0.7, delay: noMotion ?? 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="absolute bottom-[12%] right-[7%] h-24 w-24 rotate-45 border-2 border-[#62DCC6]/70 sm:h-36 sm:w-36"
      />

      <AnimatePresence>
        {(stage === "logo" || stage === "tagline" || stage === "events" || stage === "exit") && (
          <motion.div
            key="logo"
            initial={{ opacity: 0, scale: 0.55, y: 30 }}
            animate={{ opacity: stage === "exit" ? 0 : 1, scale: stage === "events" ? 0.78 : 1, y: stage === "events" ? -210 : 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: noMotion ?? (stage === "exit" ? 0.7 : 0.65), ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 text-center"
          >
            <div className="relative whitespace-nowrap">
              <motion.span
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: noMotion ?? 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="mr-[0.04em] inline-block text-[18vw] font-black leading-none tracking-[-0.09em] sm:text-[112px]"
              >
                st.
              </motion.span>
              <motion.span
                initial={{ x: 100, opacity: 0, rotate: 8 }}
                animate={{ x: 0, opacity: 1, rotate: 0 }}
                transition={{ duration: noMotion ?? 0.65, delay: noMotion ?? 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="inline-block text-[18vw] font-black leading-none tracking-[-0.09em] text-[#FF6B58]"
              >
                CIRCLE
              </motion.span>
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: noMotion ?? 0.5, delay: noMotion ?? 0.35 }}
                className="absolute -bottom-3 left-[6%] h-2 w-[88%] origin-left -skew-x-12 bg-[#FFD84D]"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {stage === "tagline" && (
          <motion.div
            key="tagline"
            initial={{ opacity: 0, y: 90 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -70 }}
            transition={{ duration: noMotion ?? 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-1/2 top-[68%] z-20 w-[92%] -translate-x-1/2 text-center"
          >
            <div className="flex flex-wrap justify-center gap-x-[0.18em] text-[clamp(1.4rem,5vw,4.5rem)] font-black uppercase leading-[0.92] tracking-[-0.055em]">
              {"NEVER EXPERIENCE AN EVENT ALONE.".split(" ").map((word, index) => (
                <motion.span
                  key={word + index}
                  initial={{ y: index % 2 === 0 ? 70 : -70, opacity: 0, rotate: index % 2 === 0 ? -7 : 7 }}
                  animate={{ y: 0, opacity: 1, rotate: 0 }}
                  transition={{
                    duration: noMotion ?? 0.48,
                    delay: noMotion ?? index * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={index === 4 ? "text-[#62DCC6]" : index === 5 ? "text-[#FFD84D]" : ""}
                >
                  {word}
                </motion.span>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {stage === "events" && (
          <motion.div
            key="events"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.08 }}
            transition={{ duration: noMotion ?? 0.45 }}
            className="absolute inset-x-0 bottom-[9%] z-20 mx-auto max-w-5xl px-4"
          >
            <div className="grid grid-cols-5 items-end gap-2 sm:gap-5">
              {eventNames.map((event, index) => (
                <motion.div
                  key={event.name}
                  initial={{ y: 120, opacity: 0, scale: 0.7, rotate: index % 2 === 0 ? -12 : 12 }}
                  animate={{ y: 0, opacity: 1, scale: 1, rotate: 0 }}
                  transition={{
                    duration: noMotion ?? 0.5,
                    delay: noMotion ?? index * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="flex flex-col items-center"
                >
                  <motion.div
                    animate={reduceMotion ? undefined : { y: [0, -8, 0], rotate: [0, index % 2 === 0 ? 5 : -5, 0] }}
                    transition={{ duration: 1.4 + index * 0.12, repeat: Infinity, ease: "easeInOut" }}
                    className="flex aspect-square w-[12vw] max-w-20 items-center justify-center rounded-full border-2 text-center text-[clamp(0.65rem,2.5vw,1.1rem)] font-black sm:w-20"
                    style={{ borderColor: event.color, color: event.color, boxShadow: `0 0 28px ${event.color}33` }}
                  >
                    {event.symbol}
                  </motion.div>
                  <span className="mt-2 text-center text-[9px] font-bold uppercase tracking-[0.08em] text-white/75 sm:text-xs">
                    {event.name}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}