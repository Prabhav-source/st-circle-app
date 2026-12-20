"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Users } from "lucide-react";

export function SoloModeEntry() {
  return (
    <section className="bg-white py-14 sm:py-18">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-7 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-[32px] bg-[#7047EB] text-white"
        >
          <div className="grid items-center lg:grid-cols-[1.05fr_.95fr]">
            <div className="relative z-10 p-7 sm:p-10 lg:p-14">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-2 text-xs font-black uppercase tracking-[0.14em] text-[#FFD166]">
                <Sparkles size={14} /> Solo Mode
              </div>
              <h2 className="mt-5 max-w-xl text-4xl font-black leading-[0.96] tracking-[-0.06em] sm:text-6xl">
                Going solo does not mean going alone.
              </h2>
              <p className="mt-5 max-w-lg text-base leading-7 text-white/75 sm:text-lg">
                Meet compatible students before the event, form a small circle and arrive together.
              </p>
              <Link href="/solo-mode" className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#FFD166] px-6 py-3.5 text-sm font-black text-[#10152C] transition hover:-translate-y-0.5 hover:bg-white">
                Try Solo Mode <ArrowRight size={17} />
              </Link>
            </div>
            <div className="relative min-h-[300px] overflow-hidden lg:min-h-[460px]">
              <Image src="/posters/solo-mode-poster.svg" alt="Solo Mode community poster" fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" unoptimized />
              <div className="absolute inset-0 bg-gradient-to-r from-[#7047EB] via-transparent to-transparent" />
              <div className="absolute bottom-6 right-6 rounded-2xl border border-white/25 bg-[#10152C]/75 p-4 backdrop-blur-xl">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-full bg-[#67DCC0] text-[#10152C]"><Users size={18} /></div>
                  <div>
                    <p className="text-sm font-black">5 people nearby</p>
                    <p className="text-xs text-white/60">Ready to connect</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
