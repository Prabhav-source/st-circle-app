"use client";

import { Navigation } from "@/components/layout/navigation";
import Link from "next/link";

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col relative">
      <Navigation />
      <main className="flex-1 pt-[72px] relative z-0">{children}</main>
      <footer className="bg-[#10152C] text-white">
        <div className="mx-auto max-w-[1380px] px-5 py-12 sm:px-7 lg:px-10">
          <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
            <div>
              <div className="flex items-center gap-2">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-[#7047EB] text-sm font-black">st</span>
                <span className="text-xl font-black tracking-[-0.06em]">CIRCLE</span>
              </div>
              <p className="mt-4 max-w-sm text-sm leading-6 text-white/65">
                Find the events, people and communities that make campus life unforgettable.
              </p>
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#67DCC0]">Discover</p>
              <div className="mt-4 space-y-3 text-sm text-white/75">
                <Link className="block hover:text-white" href="/events">Explore events</Link>
                <Link className="block hover:text-white" href="/solo-mode">Solo Mode</Link>
                <Link className="block hover:text-white" href="/circles">Communities</Link>
              </div>
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#FFD166]">Your space</p>
              <div className="mt-4 space-y-3 text-sm text-white/75">
                <Link className="block hover:text-white" href="/profile">My Experience</Link>
                <Link className="block hover:text-white" href="/notifications">Notifications</Link>
                <Link className="block hover:text-white" href="/people">People</Link>
              </div>
            </div>
          </div>
          <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-5 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
            <span>© 2026 st.CIRCLE</span>
            <span>Made for campus life.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
