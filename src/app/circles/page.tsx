"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import Image from "next/image";
import { Users, MapPin, ChevronRight, Clock, Search, Menu, Bell, User as UserIcon } from "lucide-react";
import {
  getStoredData,
  getCurrentUser,
  joinCircle,
  leaveCircle,
  createCircle,
  addNotification,
} from "@/lib/storage";
import type { Circle, User } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { mockCircles, mockCurrentUser, mockEvents } from "@/data/mock-data";

export default function CirclesPage() {
  const [circles, setCircles] = useState<Circle[]>(mockCircles);
  const [isOpen, setIsOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [newCircleName, setNewCircleName] = useState("");
  const [newCircleDesc, setNewCircleDesc] = useState("");
  const [newCircleInterests, setNewCircleInterests] = useState("");
  const [currentUser, setCurrentUser] = useState<User | null>(mockCurrentUser);

  useEffect(() => {
    const data = getStoredData();
    setCircles(data.circles);
    setCurrentUser(getCurrentUser() || mockCurrentUser);
  }, []);

  const isMember = (circleId: string) =>
    currentUser?.joinedCircles.includes(circleId) || false;

  const handleJoin = useCallback(
    (circleId: string) => {
      if (!currentUser) {
        setIsOpen(true);
        return;
      }
      const success = joinCircle(currentUser.id, circleId);
      if (success) {
        setCurrentUser(getCurrentUser());
        setCircles((prev) =>
          prev.map((c) =>
            c.id === circleId
              ? { ...c, members: [...c.members, currentUser] }
              : c
          )
        );
      }
    },
    [currentUser]
  );

  const handleLeave = useCallback(
    (circleId: string) => {
      if (!currentUser) return;
      leaveCircle(currentUser.id, circleId);
      setCurrentUser(getCurrentUser());
      setCircles((prev) =>
        prev.map((c) =>
          c.id === circleId
            ? { ...c, members: c.members.filter((m) => m.id !== currentUser.id) }
            : c
        )
      );
    },
    [currentUser]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !newCircleName.trim()) return;
    const interests = newCircleInterests
      .split(",")
      .map((i) => i.trim())
      .filter(Boolean);
    const circle = createCircle(
      currentUser.id,
      newCircleName.trim(),
      newCircleDesc.trim(),
      interests,
      6,
      null,
      false
    );
    if (circle) {
      setCurrentUser(getCurrentUser());
      setCircles((prev) => [...prev, circle]);
      addNotification({
        userId: currentUser.id,
        title: "Circle Created",
        message: `Your circle "${circle.name}" has been created.`,
        type: "success",
        read: false,
        actionUrl: `/circles/${circle.id}`,
      });
    }
    setCreateOpen(false);
    setNewCircleName("");
    setNewCircleDesc("");
    setNewCircleInterests("");
  };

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
              <Link href="/circles" className="text-sm font-medium text-crimson">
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
                Circles
              </motion.h1>
              <p className="text-ink-muted">
                Small groups of 4-6 who share your interests.
              </p>
            </div>

            {currentUser && (
              <Button onClick={() => setCreateOpen(true)} size="sm">
                Create Circle
              </Button>
            )}
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {circles.map((circle) => {
              const member = circle.members.find((m) => m.id === currentUser?.id);
              const isFull = circle.members.length >= circle.maxMembers;
              const event = mockEvents.find((item) => item.id === circle.eventId);
              const circlePosters: Record<string, string> = {
                "circle-1": "/posters/event-tech-summit.svg",
                "circle-2": "/posters/event-neon-nights.svg",
                "circle-3": "/posters/event-code-clash.svg",
                "circle-4": "/posters/event-design-thinking.svg",
                "circle-5": "/posters/event-campus-carnival.svg",
                "circle-6": "/posters/event-open-mic.svg",
              };
              const circleImage =
                circlePosters[circle.id] ||
                event?.image ||
                "/posters/poster-small-circles.svg";
              return (
                <motion.div
                  key={circle.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  className="group"
                >
                  <Card padded={false} className="hover:border-crimson/30 transition-colors">
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <Image
                        src={circleImage}
                        alt={`${circle.name} community`}
                        fill
                        sizes="(max-width:768px) 100vw, (max-width:1024px) 50vw, 33vw"
                        className="object-cover"
                        unoptimized
                      />
                      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/10 to-black/35" />
                      <div className="absolute top-3 left-3">
                        <Badge variant={isFull ? "deep" : "default"}>
                          {isFull ? "Full" : `${circle.members.length}/${circle.maxMembers}`}
                        </Badge>
                      </div>
                      <div className="absolute bottom-3 left-3 flex -space-x-2">
                        {circle.members.slice(0, 5).map((m) => (
                          <div
                            key={m.id}
                            className="w-8 h-8 rounded-full border border-border bg-surface-3 flex items-center justify-center text-xs font-bold text-ink"
                          >
                            {m.initials}
                          </div>
                        ))}
                        {circle.members.length > 5 && (
                          <div className="w-8 h-8 rounded-full border border-border bg-crimson-deep flex items-center justify-center text-xs font-bold text-ink">
                            +{circle.members.length - 5}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="p-5">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold text-crimson uppercase tracking-wider">
                          {circle.interests.slice(0, 2).join(" · ")}
                        </span>
                      </div>
                      <Link
                        href={`/circles/${circle.id}`}
                        className="block"
                      >
                        <h3 className="font-display font-semibold text-ink mb-1 group-hover:text-crimson transition-colors">
                          {circle.name}
                        </h3>
                        <p className="text-sm text-ink-muted line-clamp-2">{circle.description}</p>
                      </Link>
                      <div className="mt-4 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs text-ink-muted">
                          <Users size={12} strokeWidth={2} />
                          <span>{circle.members.length} members</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {currentUser ? (
                            isMember(circle.id) ? (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleLeave(circle.id)}
                                className="text-xs px-3 py-1.5 text-ink-muted hover:text-crimson"
                              >
                                Leave
                              </Button>
                            ) : isFull ? (
                              <Button
                                variant="ghost"
                                size="sm"
                                disabled
                                className="text-xs px-3 py-1.5 text-ink-muted"
                              >
                                Full
                              </Button>
                            ) : (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleJoin(circle.id)}
                                className="text-xs px-3 py-1.5"
                              >
                                Join <ChevronRight size={12} strokeWidth={2} />
                              </Button>
                            )
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setIsOpen(true)}
                              className="text-xs px-3 py-1.5"
                            >
                              Join
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          {circles.length === 0 && (
            <div className="text-center py-20">
              <p className="text-ink-muted">No circles yet. Create one to get started.</p>
            </div>
          )}
        </div>
      </main>

      {isOpen && currentUser === null && (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-surface-3 border border-border p-8 rounded-2xl max-w-md w-full mx-4">
            <h3 className="font-display font-bold text-ink mb-4">Sign in to join circles</h3>
            <p className="text-ink-muted mb-6">Create a profile to join circles and connect with others.</p>
            <Button onClick={() => setIsOpen(false)} className="w-full">
              Continue as Guest
            </Button>
          </div>
        </div>
      )}

      {createOpen && currentUser && (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-surface-3 border border-border p-8 rounded-2xl max-w-md w-full mx-4">
            <h3 className="font-display font-bold text-ink mb-6">Create a Circle</h3>
            <form
              onSubmit={handleCreate}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-ink mb-2">Circle Name</label>
                <input
                  type="text"
                  value={newCircleName}
                  onChange={(e) => setNewCircleName(e.target.value)}
                  placeholder="e.g. Late Night Coders"
                  className="w-full px-4 py-2.5 rounded-lg bg-surface-4 border border-border text-ink focus:outline-none focus:border-crimson/50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink mb-2">Description</label>
                <textarea
                  value={newCircleDesc}
                  onChange={(e) => setNewCircleDesc(e.target.value)}
                  placeholder="What is this circle about?"
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-lg bg-surface-4 border border-border text-ink focus:outline-none focus:border-crimson/50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink mb-2">Interests</label>
                <input
                  type="text"
                  value={newCircleInterests}
                  onChange={(e) => setNewCircleInterests(e.target.value)}
                  placeholder="e.g. coding, poetry, jazz"
                  className="w-full px-4 py-2.5 rounded-lg bg-surface-4 border border-border text-ink focus:outline-none focus:border-crimson/50"
                />
                <p className="text-xs text-ink-muted mt-1">Comma-separated interests</p>
              </div>
              <div className="flex gap-3">
                <Button type="button" variant="outline" onClick={() => setCreateOpen(false)} size="sm">
                  Cancel
                </Button>
                <Button type="submit" size="sm">Create Circle</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
