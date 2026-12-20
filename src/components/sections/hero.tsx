"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CalendarDays, MapPin, Sparkles, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#F7F7FB] py-10 sm:py-14 lg:py-16">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-7 lg:px-10">
        <motion.div
          className="grid items-center gap-10 lg:grid-cols-[1.02fr_.98fr]"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.25, 1, 0.5, 1] }}
        >
          <div className="relative z-10">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#7047EB]/15 bg-white px-3 py-2 text-xs font-black uppercase tracking-[0.12em] text-[#7047EB] shadow-[0_8px_24px_rgba(16,21,44,.06)]">
              <Sparkles size={14} fill="#FFD166" className="text-[#FF5964]" />
              Your campus, turned up
            </div>
            <h1 className="max-w-[760px] text-[clamp(3.2rem,7vw,7.2rem)] font-black leading-[0.88] tracking-[-0.075em] text-[#10152C]">
              Your next favourite <span className="text-[#7047EB]">memory</span> starts here.
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-[#697087] sm:text-xl">
              Discover events, meet your people and make every campus experience count.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/events" className="inline-flex">
                <Button size="lg" className="h-14 w-full rounded-full bg-[#7047EB] px-7 text-base text-white shadow-[0_14px_30px_rgba(112,71,235,.22)] hover:bg-[#5430C9] sm:w-auto">
                  Explore Events <ArrowRight className="ml-2" size={18} />
                </Button>
              </Link>
              <Link href="/solo-mode" className="inline-flex">
                <Button variant="outline" size="lg" className="h-14 w-full rounded-full border-[#10152C]/15 bg-white px-7 text-base text-[#10152C] hover:bg-[#EAE5FF] sm:w-auto">
                  Find Your Circle
                </Button>
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="relative ml-auto aspect-[5/4] max-h-[620px] w-full overflow-hidden rounded-[32px] bg-[#10152C] shadow-[0_30px_70px_rgba(16,21,44,.16)]">
              <Image
                src="/posters/hero-poster.svg"
                alt="Students discovering an Autumn Literary Soirée"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
                priority
                unoptimized
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#10152C]/75 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 rounded-[22px] border border-white/20 bg-white/88 p-4 backdrop-blur-xl sm:bottom-7 sm:left-7 sm:right-auto sm:w-[330px]">
                <div className="flex items-center gap-3">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#FF5964] text-white"><CalendarDays size={20} /></div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-black text-[#10152C]">Autumn Literary Soirée</p>
                    <p className="mt-1 flex items-center gap-1 text-xs font-bold text-[#697087]"><MapPin size={12} /> The Old Library</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -right-3 -top-5 hidden items-center gap-2 rounded-2xl border border-white bg-[#FFD166] px-4 py-3 text-[#10152C] shadow-[0_16px_35px_rgba(16,21,44,.14)] sm:flex">
              <Users size={17} />
              <span className="text-sm font-black">42 going</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
