"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { User, MapPin, Clock, Search, Menu, Bell, Activity } from "lucide-react";
import { getStoredData, getCurrentUser, addNotification, addActivity } from "@/lib/storage";
import type { User as UserType } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { mockUsers, mockCurrentUser } from "@/data/mock-data";

export default function PeoplePage() {
  const [users, setUsers] = useState<UserType[]>(mockUsers);
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(mockCurrentUser);

  useEffect(() => {
    const data = getStoredData();
    setUsers(data.users);
    setCurrentUser(getCurrentUser() || mockCurrentUser);
  }, []);

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.city.toLowerCase().includes(search.toLowerCase()) ||
      u.interests.some((i) => i.toLowerCase().includes(search.toLowerCase()))
  );

  const handleConnect = useCallback(
    (userId: string, userName: string) => {
      if (!currentUser) {
        setIsOpen(true);
        return;
      }
      addActivity({
        userId: currentUser.id,
        type: "saved_event",
        targetId: userId,
        targetType: "circle",
        metadata: { circleName: "", eventTitle: "" },
      });
      addNotification({
        userId: userId,
        title: "New Connection",
        message: `${currentUser.name} wants to connect with you`,
        type: "success",
        read: false,
        actionUrl: `/profile`,
      });
    },
    [currentUser, setIsOpen]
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
              <Link href="/people" className="text-sm font-medium text-crimson">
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
                <User size={18} strokeWidth={2} />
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
                People
              </motion.h1>
              <p className="text-ink-muted">
                Discover students near you who are also attending solo.
              </p>
            </div>

            <div className="relative flex-1 w-full sm:w-auto">
              <Search size={16} strokeWidth={1.5} className="absolute left-3 top-3 text-ink-muted" />
              <input
                type="text"
                placeholder="Search people by name, city, or interests..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg bg-surface-3 border border-border text-ink placeholder-ink-muted focus:outline-none focus:border-crimson/50"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filtered.map((user) => {
              const isMe = currentUser?.id === user.id;
              return (
                <motion.div
                  key={user.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  className="group"
                >
                  <Card padded={false} className="hover:border-crimson/30 transition-colors cursor-pointer">
                    <div className="relative aspect-square overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-b from-black/60 to-transparent" />
                      <div className="absolute top-3 left-3">
                        <Badge variant="default">{user.year}</Badge>
                      </div>
                      <div className="absolute bottom-3 left-3 right-3 p-4">
                        <div className="w-12 h-12 rounded-full border border-border bg-surface-3 flex items-center justify-center mx-auto mb-3">
                          <span className="text-sm font-bold text-ink">{user.initials}</span>
                        </div>
                        <h3 className="font-display font-semibold text-ink text-center mb-1">
                          {user.name}
                        </h3>
                        <p className="text-xs text-ink-muted text-center mb-3">
                          {user.course} · {user.university}
                        </p>
                        <div className="flex justify-center gap-2">
                          {user.interests.slice(0, 3).map((interest) => (
                            <Badge
                              key={interest}
                              variant="default"
                              className="text-xs px-2 py-0.5"
                            >
                              {interest}
                          </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                    {!isMe && (
                      <div className="p-4 pt-2">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <MapPin size={14} strokeWidth={2} className="text-ink-muted" />
                            <span className="text-xs text-ink-muted">{user.city}</span>
                          </div>
                          <Button variant="outline" size="sm" className="text-xs px-3 py-1.5" onClick={() => handleConnect(user.id, user.name)}>
                            Connect
                          </Button>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-ink-muted">
                          <Activity size={12} strokeWidth={2} />
                          <span>{user.attendedEvents.length} events</span>
                        </div>
                      </div>
                    )}
                  </Card>
                </motion.div>
              );
              })}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-20">
              <p className="text-ink-muted">No people found matching your search.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}


