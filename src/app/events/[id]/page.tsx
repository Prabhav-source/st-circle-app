"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { getStoredData, getCurrentUser, registerForEvent, saveEvent, unsaveEvent } from "@/lib/storage";
import type { Event } from "@/types";
import { mockEvents, mockUsers, mockCircles, mockCurrentUser } from "@/data/mock-data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { MapPin, Clock, Users, ChevronRight, Share2, Mail, Phone } from "lucide-react";
import Image from "next/image";

export const dynamic = "force-dynamic";

export default function EventDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const eventId = typeof id === "string" ? id : "";
  const [event, setEvent] = useState<Event | undefined>(
    () => mockEvents.find((item) => item.id === eventId)
  );
  const [currentUser, setCurrentUser] = useState(mockCurrentUser);
  const [isRegistered, setIsRegistered] = useState(
    () => mockCurrentUser.attendedEvents.includes(eventId)
  );
  const [isSaved, setIsSaved] = useState(
    () => mockCurrentUser.savedEvents.includes(eventId)
  );
  const [circles, setCircles] = useState(mockCircles);
  const [users, setUsers] = useState(mockUsers);

  useEffect(() => {
    const data = getStoredData();
    const storedEvent = data.events.find((item) => item.id === eventId);
    const storedUser = getCurrentUser();
    setEvent(storedEvent || mockEvents.find((item) => item.id === eventId));
    setCurrentUser(storedUser || mockCurrentUser);
    setIsRegistered(Boolean(storedUser && storedEvent?.attendees.includes(storedUser.id)));
    setIsSaved(Boolean(storedUser?.savedEvents.includes(eventId)));
    setCircles(data.circles);
    setUsers(data.users);
  }, [eventId]);

  if (!event) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="text-center px-4">
          <h1 className="text-4xl font-display font-bold text-ink mb-4">Event Not Found</h1>
          <p className="text-ink-muted mb-6">The event you're looking for doesn't exist.</p>
          <Link href="/events">
            <Button>Browse Events</Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleRegister = () => {
    if (!currentUser) return;
    if (registerForEvent(currentUser.id, event.id)) {
      setCurrentUser(getCurrentUser() || mockCurrentUser);
      setIsRegistered(true);
      setEvent((current) =>
        current
          ? {
              ...current,
              attendeeCount: current.attendeeCount + 1,
              attendees: [...current.attendees, currentUser.id],
            }
          : current
      );
    }
  };

  const handleSave = () => {
    if (!currentUser) return;
    if (isSaved) {
      unsaveEvent(currentUser.id, event.id);
      setCurrentUser(getCurrentUser() || mockCurrentUser);
      setIsSaved(false);
    } else {
      saveEvent(currentUser.id, event.id);
      setCurrentUser(getCurrentUser() || mockCurrentUser);
      setIsSaved(true);
    }
  };

  const handleShare = async (method: "link" | "email") => {
    const url = typeof window === "undefined" ? "" : window.location.href;
    if (method === "email") {
      window.location.href = `mailto:?subject=${encodeURIComponent(event.title)}&body=${encodeURIComponent(url)}`;
      return;
    }
    if (navigator.share) {
      await navigator.share({ title: event.title, text: event.description, url }).catch(() => undefined);
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(url).catch(() => undefined);
    }
  };

  const availableCircles = circles.filter((circle) => circle.eventId === event.id);
  const attendeeUsers = users.filter((user) => event.attendees.includes(user.id));
  const relatedEvents = mockEvents
    .filter((item) => item.id !== event.id && (item.category === event.category || item.city === event.city))
    .slice(0, 3);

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
              <Link href="/events" className="text-sm font-medium text-ink-muted hover:text-ink">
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
                <Share2 size={18} strokeWidth={2} />
              </a>
              <a href="/profile" className="p-2 text-ink-muted hover:text-crimson">
                <Phone size={18} strokeWidth={2} />
              </a>
            </div>

            <Link href="/events" className="md:hidden p-1.5 text-ink hover:text-ink/80">
              <ChevronRight size={18} strokeWidth={2} />
            </Link>
          </div>
        </div>
      </nav>

      <main className="pt-20">
        <article className="relative">
          <div className="relative aspect-[16/9] overflow-hidden">
            <Image
              src={event.image}
              alt={event.title}
              fill
              sizes="(max-width: 768px) 100vw, 80vw"
              className="object-cover"
              priority
              unoptimized
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent" />
            <div className="absolute top-6 left-6 right-6">
              <div className="flex justify-between items-start">
                <Badge variant={event.isFree ? "default" : "crimson"}>
                  {event.isFree ? "Free" : `₹${event.price}`}
                </Badge>
                <button
                  onClick={handleSave}
                  className={`p-3 rounded-lg transition-colors ${isSaved ? "text-crimson bg-crimson/10" : "text-ink/60 bg-white/5 hover:text-ink hover:bg-white/10"}`}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
                  <div>
                    <span className="editorial-label block text-crimson uppercase tracking-wider text-xs mb-2">
                      {event.category}
                    </span>
                    <h1 className="text-4xl md:text-5xl font-display font-bold tracking-tight mb-4">
                      {event.title}
                    </h1>
                    <p className="text-lg text-ink-muted leading-relaxed max-w-2xl">
                      {event.description}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-ink mb-1">
                      {event.date} · {event.time}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-ink-muted">
                      <MapPin size={14} strokeWidth={2} className="text-crimson" />
                      <span>{event.location}</span>
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-surface-3 border border-border rounded-xl p-5">
                    <div className="flex items-center gap-3 mb-4">
                      <Users size={20} strokeWidth={2} className="text-crimson" />
                      <span className="font-medium text-ink">Attendees</span>
                    </div>
                    <div className="text-3xl font-bold text-ink">{event.attendeeCount}</div>
                    <p className="text-sm text-ink-muted mt-2">people going</p>
                  </div>

                  <div className="bg-surface-3 border border-border rounded-xl p-5">
                    <div className="flex items-center gap-3 mb-4">
                      <Clock size={20} strokeWidth={2} className="text-crimson" />
                      <span className="font-medium text-ink">Schedule</span>
                    </div>
                    <ul className="space-y-2">
                      {event.schedule.map((item, i) => (
                        <li key={i} className="text-sm text-ink-muted flex gap-3">
                          <span className="w-16 text-xs text-crimson font-mono">{item.split(" - ")[0]}</span>
                          <span>{item.split(" - ").slice(1).join(" - ")}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="bg-surface-3 border border-border rounded-xl p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <MapPin size={20} strokeWidth={2} className="text-crimson" />
                    <span className="font-medium text-ink">Location</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin size={16} strokeWidth={2} className="text-crimson mt-0.5" />
                    <div>
                      <p className="font-medium text-ink">{event.location}</p>
                      <p className="text-sm text-ink-muted">{event.city}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-surface-3 border border-border rounded-xl p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Users size={20} strokeWidth={2} className="text-crimson" />
                      <span className="font-medium text-ink">Students attending</span>
                    </div>
                    <Link href="/solo-mode" className="text-xs font-black text-[#7047EB]">Find Attendees</Link>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {attendeeUsers.length ? attendeeUsers.map((user) => (
                      <div key={user.id} className="flex items-center gap-2 rounded-full border border-border bg-surface-4 px-3 py-2">
                        <span className="grid h-7 w-7 place-items-center rounded-full bg-[#7047EB] text-[10px] font-black text-white">{user.initials}</span>
                        <span className="text-xs font-bold text-ink">{user.name}</span>
                      </div>
                    )) : (
                      <p className="text-sm text-ink-muted">Be one of the first students to join this event.</p>
                    )}
                  </div>
                </div>

                <div className="bg-surface-3 border border-border rounded-xl p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Users size={20} strokeWidth={2} className="text-crimson" />
                      <span className="font-medium text-ink">Available circles</span>
                    </div>
                    <Link href="/solo-mode" className="text-xs font-black text-[#7047EB]">Explore all</Link>
                  </div>
                  {availableCircles.length ? (
                    <div className="space-y-3">
                      {availableCircles.map((circle) => (
                        <Link key={circle.id} href={`/circles/${circle.id}`} className="flex items-center justify-between rounded-xl border border-border bg-surface-4 p-3 transition hover:border-crimson/30">
                          <div>
                            <p className="text-sm font-bold text-ink">{circle.name}</p>
                            <p className="mt-1 text-xs text-ink-muted">{circle.members.length}/{circle.maxMembers} members</p>
                          </div>
                          <ChevronRight size={16} className="text-crimson" />
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-4 rounded-xl border border-dashed border-border p-4">
                      <p className="text-sm text-ink-muted">No circle is linked yet. Start one for this event.</p>
                      <Link href="/solo-mode"><Button size="sm">Join a Circle</Button></Link>
                    </div>
                  )}
                </div>

                <div className="bg-surface-3 border border-border rounded-xl p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <Users size={20} strokeWidth={2} className="text-crimson" />
                    <span className="font-medium text-ink">Rules</span>
                  </div>
                  <ul className="space-y-2 text-sm text-ink-muted">
                    {event.rules.map((rule, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="text-crimson">•</span>
                        {rule}
                      </li>
                    ))}
                  </ul>
                </div>

                {relatedEvents.length > 0 && (
                  <div>
                    <h2 className="mb-4 text-2xl font-black text-ink">Related events</h2>
                    <div className="grid gap-3 sm:grid-cols-3">
                      {relatedEvents.map((related) => (
                        <Link key={related.id} href={`/events/${related.id}`} className="group overflow-hidden rounded-xl border border-border bg-surface-3">
                          <div className="relative aspect-[16/10]">
                            <Image src={related.image} alt={related.title} fill sizes="(max-width:640px) 100vw, 25vw" className="object-cover transition duration-500 group-hover:scale-[1.04]" unoptimized />
                          </div>
                          <div className="p-3">
                            <p className="text-xs font-black text-crimson">{related.category}</p>
                            <h3 className="mt-1 text-sm font-bold text-ink">{related.title}</h3>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="lg:col-span-1 space-y-6">
                <Card padded={false} className="sticky top-24">
                  <div className="p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-full border border-border bg-surface-3 flex items-center justify-center">
                        <span className="text-xs font-bold text-ink">{currentUser?.initials || "?"}</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-ink">You</p>
                        <p className="text-xs text-ink-muted">{currentUser?.name || "Guest"}</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {!currentUser ? (
                        <div className="space-y-3">
                          <p className="text-sm text-ink-muted">Sign in to register for this event.</p>
                          <Link href="/profile" className="block w-full">
                            <Button variant="outline" size="sm" className="w-full">Choose Profile</Button>
                          </Link>
                        </div>
                      ) : isRegistered ? (
                        <div className="space-y-3">
                          <Badge variant="deep" className="px-4 py-2 text-sm">
                            Registered
                          </Badge>
                          <Button variant="outline" size="sm" className="w-full">
                            View Details
                          </Button>
                        </div>
                      ) : (
                        <Button
                          size="lg"
                          className="w-full"
                          onClick={handleRegister}
                        >
                          Register for Event
                        </Button>
                      )}

                      <button
                        onClick={handleSave}
                        className={`w-full py-3 rounded-lg border transition-colors ${
                          isSaved
                            ? "border-crimson text-crimson bg-crimson/5"
                            : "border-border text-ink hover:bg-surface-4"
                        }`}
                      >
                        {isSaved ? "Saved" : "Save Event"}
                      </button>
                    </div>

                    <div className="mt-6 pt-6 border-t border-border">
                      <p className="text-xs font-medium text-ink-muted mb-3">Share this event</p>
                      <div className="flex gap-3">
                        <button type="button" aria-label="Share by email" onClick={() => handleShare("email")} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-ink">
                          <Mail size={18} strokeWidth={2} />
                        </button>
                        <button type="button" aria-label="Copy or share event link" onClick={() => handleShare("link")} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-ink">
                          <Phone size={18} strokeWidth={2} />
                        </button>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </article>
      </main>
    </div>
  );
}
