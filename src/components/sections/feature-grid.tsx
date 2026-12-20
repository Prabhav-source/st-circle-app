"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CalendarDays, MapPin, Users } from "lucide-react";
import { mockEvents, mockCircles } from "@/data/mock-data";

const categoryStyles: Record<string, string> = {
  Literary: "bg-[#EAE5FF] text-[#7047EB]",
  Music: "bg-[#FFE7E9] text-[#C83846]",
  Architecture: "bg-[#DDF7EF] text-[#247B68]",
  Hackathon: "bg-[#FFF2C7] text-[#8A6811]",
  "College Fest": "bg-[#FFE2D2] text-[#B94F2C]",
  Heritage: "bg-[#DDEBFF] text-[#315F9F]",
};

export function FeatureGrid() {
  const featured = mockEvents.slice(0, 3);
  const trending = mockEvents.slice(3, 7);

  return (
    <>
      <section className="bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-7 lg:px-10">
          <div className="mb-7 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#7047EB]">Handpicked for you</p>
              <h2 className="mt-2 text-3xl font-black tracking-[-0.055em] text-[#10152C] sm:text-5xl">Featured events</h2>
            </div>
            <Link href="/events" className="hidden items-center gap-2 text-sm font-black text-[#7047EB] sm:flex">
              View all <ArrowRight size={17} />
            </Link>
          </div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((event, index) => (
              <motion.article
                key={event.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.55, delay: index * 0.08 }}
                className="group overflow-hidden rounded-[26px] border border-[#10152C]/8 bg-white shadow-[0_16px_40px_rgba(16,21,44,.07)]"
              >
                <Link href={`/events/${event.id}`} className="block">
                  <div className="relative aspect-[16/11] overflow-hidden">
                    <Image src={event.image} alt={event.title} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover transition duration-700 group-hover:scale-[1.04]" priority={index === 0} unoptimized />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#10152C]/60 via-transparent to-transparent" />
                    <span className={`absolute left-4 top-4 rounded-full px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.08em] ${categoryStyles[event.category] || "bg-white text-[#10152C]"}`}>
                      {event.category}
                    </span>
                    <div className="absolute bottom-4 left-4 rounded-xl bg-white/92 px-3 py-2 text-[#10152C] backdrop-blur">
                      <p className="text-[10px] font-black uppercase tracking-wider text-[#7047EB]">{event.date.split(",")[0]}</p>
                      <p className="text-lg font-black leading-none">{event.date.split(",")[1] || event.date}</p>
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="text-xl font-black tracking-[-0.035em] text-[#10152C] transition group-hover:text-[#7047EB]">{event.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#697087]">{event.description}</p>
                    <div className="mt-4 flex items-center justify-between border-t border-[#10152C]/8 pt-4">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-[#697087]"><MapPin size={14} /> {event.city}</span>
                      <span className="flex items-center gap-1.5 text-xs font-black text-[#10152C]"><Users size={14} /> {event.attendeeCount}</span>
                    </div>
                  </div>
                </Link>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#F7F7FB] py-14 sm:py-18">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-7 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-[1.15fr_.85fr]">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#FF5964]">Popular this week</p>
              <h2 className="mt-2 text-3xl font-black tracking-[-0.055em] sm:text-5xl">Trending student events</h2>
              <div className="mt-7 space-y-3">
                {trending.slice(0, 4).map((event) => (
                  <Link key={event.id} href={`/events/${event.id}`} className="group flex items-center gap-4 rounded-[20px] border border-[#10152C]/8 bg-white p-3 pr-5 transition hover:-translate-y-0.5 hover:border-[#7047EB]/20 hover:shadow-[0_12px_30px_rgba(16,21,44,.07)]">
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[14px]">
                      <Image src={event.image} alt="" fill sizes="96px" className="object-cover" unoptimized />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-black uppercase tracking-[0.12em] text-[#7047EB]">{event.category}</p>
                      <h3 className="mt-1 truncate text-base font-black text-[#10152C] sm:text-lg">{event.title}</h3>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-[#697087]"><CalendarDays size={13} /> {event.date} · {event.time}</p>
                    </div>
                    <ArrowRight size={18} className="shrink-0 text-[#10152C]/35 transition group-hover:translate-x-1 group-hover:text-[#7047EB]" />
                  </Link>
                ))}
              </div>
            </div>
            <div className="rounded-[28px] bg-[#10152C] p-6 text-white sm:p-8">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#67DCC0]">Active circles</p>
              <h2 className="mt-2 text-3xl font-black tracking-[-0.055em]">Find your people</h2>
              <div className="mt-6 space-y-3">
                {mockCircles.map((circle, index) => (
                  <Link href={`/circles/${circle.id}`} key={circle.id} className="flex items-center gap-4 rounded-[18px] border border-white/10 bg-white/[0.06] p-4 transition hover:bg-white/[0.11]">
                    <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-full text-sm font-black ${["bg-[#7047EB]", "bg-[#FF5964]", "bg-[#67DCC0] text-[#10152C]"][index]}`}>
                      {circle.name.slice(0, 1)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-black">{circle.name}</h3>
                      <p className="mt-1 text-xs text-white/55">{circle.members.length}/{circle.maxMembers} members</p>
                    </div>
                    <ArrowRight size={16} className="text-white/50" />
                  </Link>
                ))}
              </div>
              <Link href="/circles" className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#FFD166] px-5 py-3 text-sm font-black text-[#10152C]">
                Explore communities <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
