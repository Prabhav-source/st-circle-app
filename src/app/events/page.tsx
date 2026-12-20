"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Calendar,
  MapPin,
  Users,
  Clock,
  ChevronRight,
  Search,
  Filter,
  Menu,
  Bell,
  User as UserIcon,
} from "lucide-react";
import {
  getStoredData,
  getCurrentUser,
  registerForEvent,
  saveEvent,
  unsaveEvent,
} from "@/lib/storage";
import type { Event, User } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { mockEvents, mockCurrentUser } from "@/data/mock-data";

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>(mockEvents);
  const [filtered, setFiltered] = useState<Event[]>(mockEvents);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [isOpen, setIsOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(mockCurrentUser);

  useEffect(() => {
    const data = getStoredData();
    setEvents(data.events);
    setFiltered(data.events);
    setCurrentUser(getCurrentUser() || mockCurrentUser);
  }, []);

  useEffect(() => {
    let result = events.filter((e) => {
      const matchesSearch =
        e.title.toLowerCase().includes(search.toLowerCase()) ||
        e.description.toLowerCase().includes(search.toLowerCase()) ||
        e.city.toLowerCase().includes(search.toLowerCase());
      const matchesCategory =
        categoryFilter === "all" || e.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
    setFiltered(result);
  }, [events, search, categoryFilter]);

  const categories = [...new Set(events.map((e) => e.category))];
  const featuredEvent = events.find((event) => event.status === "Featured") || events[0];
  const trendingEvents = events.filter((event) => event.status === "Trending");

  const handleRegister = useCallback(
    (eventId: string) => {
      if (!currentUser) {
        setIsOpen(true);
        return;
      }
      const success = registerForEvent(currentUser.id, eventId);
      if (success) {
        setCurrentUser(getCurrentUser());
        setEvents((prev) =>
          prev.map((e) =>
            e.id === eventId
              ? { ...e, attendees: [...e.attendees, currentUser.id], attendeeCount: e.attendeeCount + 1 }
              : e
          )
        );
      }
    },
    [currentUser]
  );

  const handleSave = useCallback(
    (eventId: string, isSaved: boolean) => {
      if (!currentUser) {
        setIsOpen(true);
        return;
      }
      if (isSaved) {
        unsaveEvent(currentUser.id, eventId);
      } else {
        saveEvent(currentUser.id, eventId);
      }
      setCurrentUser(getCurrentUser());
    },
    [currentUser]
  );

  const isSaved = (eventId: string) =>
    currentUser?.savedEvents.includes(eventId) || false;

  return (
    <div className="min-h-screen bg-surface">
      <nav className="glass-nav fixed top-0 left-0 right-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <span className="font-display font-bold text-lg tracking-tighter text-ink">
                st.
              </span>
              <span className="font-display font-bold text-lg tracking-tighter text-crimson">
                CIRCLE
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-8">
              <Link href="/" className="text-sm font-medium text-ink-muted hover:text-ink">
                Home
              </Link>
              <Link href="/events" className="text-sm font-medium text-crimson">
                Explore Events
              </Link>
              <Link href="/circles" className="text-sm font-medium text-ink-muted hover:text-ink">
                Communities
              </Link>
              <Link href="/people" className="text-sm font-medium text-ink-muted hover:text-ink">
                My Experience
              </Link>
              <Link href="/solo-mode" className="text-sm font-medium text-[#7047EB]">
                Solo Mode
              </Link>
            </div>

            <div className="hidden md:flex items-center gap-3">
              <a href="/notifications" className="p-2 text-ink-muted hover:text-crimson relative">
                <Bell size={18} strokeWidth={2} />
              </a>
              <a href="/profile" className="p-2 text-ink-muted hover:text-crimson">
                <UserIcon size={18} strokeWidth={2} />
              </a>
            </div>

            <button
              className="md:hidden p-1.5 text-ink hover:text-ink/80"
              onClick={() => setIsOpen(true)}
            >
              <Menu size={18} strokeWidth={2} />
            </button>
          </div>
        </div>
      </nav>

      {isOpen && (
        <div className="glass-panel fixed left-4 right-4 top-20 z-[55] rounded-xl p-3 md:hidden">
          {[["Home", "/"], ["Explore Events", "/events"], ["Solo Mode", "/solo-mode"], ["Communities", "/circles"], ["My Experience", "/profile"], ["Profile", "/profile"]].map(([name, href]) => (
            <Link key={href} href={href} onClick={() => setIsOpen(false)} className="block rounded-lg px-4 py-3 text-sm text-ink-muted hover:bg-surface-4 hover:text-ink">
              {name}
            </Link>
          ))}
        </div>
      )}

      <main className="pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
            <div>
              <motion.h1
                className="text-4xl font-display font-bold tracking-tight mb-2"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                Discover Events
              </motion.h1>
              <p className="text-ink-muted">
                Find your next experience. Solo or with a circle.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
              <div className="relative flex-1">
                <Search size={16} strokeWidth={1.5} className="absolute left-3 top-3 text-ink-muted" />
                <input
                  type="text"
                  placeholder="Search events, cities, categories..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg bg-surface-3 border border-border text-ink placeholder-ink-muted focus:outline-none focus:border-crimson/50"
                />
              </div>
              <div className="relative">
                <Filter size={16} strokeWidth={1.5} className="absolute left-3 top-3 text-ink-muted" />
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg bg-surface-3 border border-border text-ink placeholder-ink-muted focus:outline-none focus:border-crimson/50 appearance-none pr-10"
                >
                  <option value="all">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {featuredEvent && (
            <Link href={`/events/${featuredEvent.id}`} className="group mb-7 block overflow-hidden rounded-[28px] bg-[#10152C] text-white shadow-[0_20px_50px_rgba(16,21,44,.12)]">
              <div className="grid md:grid-cols-[1.05fr_.95fr]">
                <div className="relative aspect-[16/10] min-h-[280px] overflow-hidden md:aspect-auto">
                  <Image src={featuredEvent.image} alt={featuredEvent.title} fill sizes="(max-width:768px) 100vw, 55vw" className="object-cover transition duration-700 group-hover:scale-[1.03]" priority unoptimized />
                </div>
                <div className="flex flex-col justify-center p-6 sm:p-9">
                  <Badge variant="crimson" className="w-fit border-[#FFD166]/20 bg-[#FFD166] text-[#10152C]">Featured</Badge>
                  <h2 className="mt-4 text-3xl font-black tracking-[-0.05em] sm:text-5xl">{featuredEvent.title}</h2>
                  <p className="mt-4 max-w-xl text-sm leading-7 text-white/65 sm:text-base">{featuredEvent.description}</p>
                  <div className="mt-6 flex items-center gap-5 text-xs font-bold text-white/70">
                    <span className="flex items-center gap-2"><Calendar size={15} /> {featuredEvent.date}</span>
                    <span className="flex items-center gap-2"><MapPin size={15} /> {featuredEvent.venue || featuredEvent.location}</span>
                  </div>
                  <span className="mt-7 inline-flex items-center gap-2 text-sm font-black text-[#FFD166]">View details <ChevronRight size={17} /></span>
                </div>
              </div>
            </Link>
          )}

          {trendingEvents.length > 0 && (
            <div className="mb-7">
              <p className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-[#FF5964]">Trending now</p>
              <div className="flex gap-3 overflow-x-auto pb-2">
                {trendingEvents.map((event) => (
                  <Link key={event.id} href={`/events/${event.id}`} className="shrink-0 rounded-full border border-[#10152C]/10 bg-white px-4 py-2.5 text-xs font-black text-[#10152C] transition hover:border-[#7047EB]/30 hover:text-[#7047EB]">
                    {event.title}
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((event) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="group relative"
              >
                <Card padded={false} className="hover:border-crimson/30 transition-colors">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image
                      src={event.image}
                      alt={event.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      unoptimized
                    />
                    <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors" />
                    <div className="absolute top-3 left-3">
                      <Badge variant={event.isFree ? "default" : "crimson"}>
                        {event.isFree ? "Free" : `₹${event.price}`}
                      </Badge>
                    </div>
                    <div className="absolute bottom-3 left-3">
                      <Badge variant="deep">
                        {event.category}
                      </Badge>
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar size={14} strokeWidth={1.5} className="text-ink-muted" />
                      <span className="text-sm text-ink-muted">{event.date}</span>
                      <Clock size={14} strokeWidth={1.5} className="text-ink-muted ml-2" />
                      <span className="text-sm text-ink-muted">{event.time}</span>
                    </div>
                    <Link
                      href={`/events/${event.id}`}
                      className="block"
                    >
                      <h3 className="font-display font-semibold text-ink mb-1 group-hover:text-crimson transition-colors">
                        {event.title}
                      </h3>
                      <p className="text-sm text-ink-muted line-clamp-2">{event.description}</p>
                    </Link>
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
                      <div className="flex items-center gap-1 text-xs text-ink-muted">
                        <Users size={12} strokeWidth={2} />
                        <span>{event.attendeeCount} going</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleSave(event.id, isSaved(event.id))}
                          className={`p-2 rounded-lg transition-colors ${
                            isSaved(event.id)
                              ? "text-crimson bg-crimson/10"
                              : "text-ink-muted hover:text-ink hover:bg-surface-4"
                          }`}
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                          </svg>
                        </button>
                        <Link href="/solo-mode" className="inline-flex">
                          <Button variant="outline" size="sm" className="text-xs px-3 py-1.5">Find Attendees</Button>
                        </Link>
                        <Link href="/solo-mode" className="inline-flex">
                          <Button size="sm" className="text-xs px-3 py-1.5">Join Circle</Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-20">
              <p className="text-ink-muted">No events found matching your criteria.</p>
            </div>
          )}
        </div>
      </main>

      {isOpen && currentUser === null && (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-surface-3 border border-border p-8 rounded-2xl max-w-md w-full mx-4">
            <h3 className="font-display font-bold text-ink mb-4">Sign in to join events</h3>
            <p className="text-ink-muted mb-6">Create a profile to register for events and save your favorites.</p>
            <Button onClick={() => setIsOpen(false)} className="w-full">
              Continue as Guest
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

import Image from "next/image";
