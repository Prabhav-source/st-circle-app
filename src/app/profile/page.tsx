"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Activity, MapPin, ChevronRight, Menu, Bell, User as UserIcon, Clock, Users } from "lucide-react";
import {
  getStoredData,
  getCurrentUser,
  getUserById,
  saveEvent,
  unsaveEvent,
  addNotification,
  addActivity,
  saveStoredData,
} from "@/lib/storage";
import type { User } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { mockCurrentUser } from "@/data/mock-data";

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [bio, setBio] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(mockCurrentUser);

  useEffect(() => {
    const data = getStoredData();
    const storedUser = getCurrentUser();
    setCurrentUser(storedUser || mockCurrentUser);
    const u = storedUser || data.users[0];
    setUser(u);
    setBio(u?.bio || "");
  }, []);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const data = getStoredData();
    const idx = data.users.findIndex((u) => u.id === user.id);
    if (idx >= 0) {
      data.users[idx] = { ...user, bio };
      saveStoredData(data);
      setUser(data.users[idx]);
    }
    setIsEditing(false);
  };

  const isSaved = (eventId: string) => user?.savedEvents.includes(eventId) || false;

  const handleSave = useCallback(
    (eventId: string, isCurrentlySaved: boolean) => {
      if (!currentUser) {
        setIsOpen(true);
        return;
      }
      if (isCurrentlySaved) {
        unsaveEvent(currentUser.id, eventId);
      } else {
        saveEvent(currentUser.id, eventId);
      }
    },
    [currentUser]
  );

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

      {!user ? (
        <div className="pt-20 flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="text-center px-4">
            <h2 className="text-2xl font-display font-bold text-ink mb-4">Profile</h2>
            <p className="text-ink-muted">Sign in to view your profile.</p>
          </div>
        </div>
      ) : (
        <main className="pt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col lg:flex-row gap-8 mb-8">
              <div className="lg:w-72 flex-shrink-0">
                <div className="relative">
                  <div className="w-32 h-32 rounded-full border border-border bg-surface-3 flex items-center justify-center mx-auto mb-4 overflow-hidden">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-2xl font-bold text-crimson">{user.initials}</span>
                    )}
                  </div>
                  {!isEditing && (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="absolute bottom-0 right-0 bg-crimson text-ink w-10 h-10 rounded-full flex items-center justify-center hover:bg-crimson-deep transition-colors"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                    </button>
                  )}
                </div>
                <h1 className="text-3xl font-display font-bold text-ink text-center mb-1">{user.name}</h1>
                <p className="text-sm text-ink-muted text-center mb-4">
                  {user.year} · {user.course} · {user.university}
                </p>
                <div className="flex justify-center gap-2">
                  {user.isSolo && (
                    <Badge variant="crimson" className="px-3 py-1.5 text-sm">
                      Solo Attendee
                    </Badge>
                  )}
                  <Badge variant="default">{user.city}</Badge>
                </div>
              </div>

              <div className="flex-1">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-xl font-display font-semibold text-ink mb-2">About</h2>
                    {isEditing ? (
                      <textarea
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        rows={4}
                        className="w-full px-4 py-3 rounded-lg bg-surface-4 border border-border text-ink focus:outline-none focus:border-crimson/50"
                      />
                    ) : (
                      <p className="text-ink-muted leading-relaxed">{user.bio}</p>
                    )}
                  </div>
                  {!isEditing && (
                    <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                      Edit
                    </Button>
                  )}
                </div>

                {isEditing && (
                  <div className="flex gap-3 mb-6">
                    <Button onClick={handleSaveProfile} size="sm">Save</Button>
                    <Button variant="outline" size="sm" onClick={() => setIsEditing(false)}>
                      Cancel
                    </Button>
                  </div>
                )}

                <div className="grid md:grid-cols-2 gap-6 mb-8">
                  <div className="bg-surface-3 border border-border rounded-xl p-4">
                    <h3 className="text-sm font-medium text-ink mb-3">Interests</h3>
                    <div className="flex flex-wrap gap-2">
                      {user.interests.map((interest: string) => (
                        <Badge key={interest} variant="default" className="text-xs px-2.5 py-1">
                          {interest}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="bg-surface-3 border border-border rounded-xl p-4">
                    <h3 className="text-sm font-medium text-ink mb-3">Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      {user.skills.map((skill: string) => (
                        <Badge key={skill} variant="default" className="text-xs px-2.5 py-1">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mb-8">
                  <h3 className="text-sm font-medium text-ink mb-3">Stats</h3>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-surface-3 border border-border rounded-xl p-4 text-center">
                      <div className="text-2xl font-bold text-ink">{user.attendedEvents.length}</div>
                      <div className="text-xs text-ink-muted">Events Attended</div>
                    </div>
                    <div className="bg-surface-3 border border-border rounded-xl p-4 text-center">
                      <div className="text-2xl font-bold text-ink">{user.joinedCircles.length}</div>
                      <div className="text-xs text-ink-muted">Circles Joined</div>
                    </div>
                    <div className="bg-surface-3 border border-border rounded-xl p-4 text-center">
                      <div className="text-2xl font-bold text-ink">{user.savedEvents.length}</div>
                      <div className="text-xs text-ink-muted">Saved Events</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {user.savedEvents.map((eventId: string) => {
                const data = getStoredData();
                const event = data.events.find((e) => e.id === eventId);
                if (!event) return null;
                return (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="group"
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
                      </div>
                      <div className="p-4">
                        <Link href={`/events/${event.id}`} className="block">
                          <h3 className="font-display font-semibold text-ink mb-1 group-hover:text-crimson transition-colors">
                            {event.title}
                          </h3>
                          <p className="text-sm text-ink-muted">{event.date} · {event.time}</p>
                        </Link>
                        <div className="mt-3 flex items-center gap-2">
                          <button
                            onClick={() => handleSave(event.id, isSaved(event.id))}
                            className="p-2 text-ink-muted hover:text-crimson transition-colors"
                          >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                            </svg>
                          </button>
                          <Link
                            href={`/events/${event.id}`}
                            className="ml-auto text-xs font-medium text-crimson hover:text-crimson/80"
                          >
                            View <ChevronRight size={12} strokeWidth={2} />
                          </Link>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>

            {user.savedEvents.length === 0 && (
              <div className="text-center py-20">
                <Activity size={48} strokeWidth={2} className="mx-auto mb-4 text-ink-muted" />
                <h3 className="text-lg font-medium text-ink mb-2">No saved events yet</h3>
                <p className="text-ink-muted">Browse events and save your favorites to see them here.</p>
              </div>
            )}
          </div>
        </main>
      )}

      {isOpen && currentUser === null && (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-surface-3 border border-border p-8 rounded-2xl max-w-md w-full mx-4">
            <h3 className="font-display font-bold text-ink mb-4">Sign in to view profile</h3>
            <p className="text-ink-muted mb-6">Create a profile to track your events and circles.</p>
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
