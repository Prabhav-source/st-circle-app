"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { Menu, Bell, User } from "lucide-react";

const navigation = [
  { name: "Home", href: "/" },
  { name: "Explore Events", href: "/events" },
  { name: "Solo Mode", href: "/solo-mode" },
  { name: "Communities", href: "/circles" },
  { name: "My Experience", href: "/profile" },
];

export function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  return (
    <nav className="glass-nav fixed top-0 left-0 right-0 z-50">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-18 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#7047EB] text-sm font-black text-white">st</span>
            <span className="text-lg font-black tracking-[-0.06em] text-[#10152C]">CIRCLE</span>
          </Link>

          <div className="hidden lg:flex items-center gap-1">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`rounded-full px-3.5 py-2 text-[13px] font-bold transition-colors ${
                  pathname === item.href
                    ? "bg-[#EAE5FF] text-[#7047EB]"
                    : "text-[#697087] hover:bg-[#F1F0F7] hover:text-[#10152C]"
                }`}
              >
                {item.name}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-2">
            <Link href="/notifications" aria-label="Notifications" className="relative grid h-10 w-10 place-items-center rounded-full border border-[#10152C]/10 bg-white text-[#10152C] transition hover:border-[#7047EB]/30 hover:text-[#7047EB]">
              <Bell size={18} strokeWidth={2} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-[#FF5964]" />
            </Link>
            <Link href="/profile" aria-label="Profile" className="grid h-10 w-10 place-items-center rounded-full bg-[#10152C] text-white transition hover:bg-[#7047EB]">
              <User size={17} strokeWidth={2.2} />
            </Link>
          </div>

          <button
            className="lg:hidden grid h-10 w-10 place-items-center rounded-full border border-[#10152C]/10 bg-white text-[#10152C]"
            onClick={() => setIsOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={18} strokeWidth={2} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden border-b border-[#10152C]/10 bg-white"
          >
            <div className="px-4 py-4 space-y-2">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className="block px-4 py-3 text-sm font-medium text-ink-muted hover:text-ink"
                >
                  {item.name}
                </Link>
              ))}
              <Link href="/profile" onClick={() => setIsOpen(false)} className="block px-4 py-3 text-sm font-bold text-[#10152C]">Profile</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

export function NavPreview() {
  return (
    <div className="flex items-center gap-3 md:hidden">
      <button className="p-1.5 text-ink-muted hover:text-ink">
        <Menu size={18} strokeWidth={2} />
      </button>
    </div>
  );
}
