"use client";

import Link from "next/link";
import { use, useState, useEffect, useCallback } from "react";
import { getStoredData, getCurrentUser, joinCircle, leaveCircle, addMessage, getMessagesByCircle } from "@/lib/storage";
import type { Circle, User } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Users, MapPin, ChevronRight, Send, Clock } from "lucide-react";
import Image from "next/image";
import { mockCircles, mockCurrentUser } from "@/data/mock-data";

export const dynamic = "force-dynamic";

export default function CircleDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: circleId } = use(params);
  const [circle, setCircle] = useState<Circle | undefined>(
    () => mockCircles.find((item) => item.id === circleId)
  );
  const [currentUser, setCurrentUser] = useState<User | null>(mockCurrentUser);
  const [messages, setMessages] = useState<any[]>([]);
  const [inputValue, setInputValue] = useState("");

  useEffect(() => {
    const data = getStoredData();
    setCircle(data.circles.find((c) => c.id === circleId) || mockCircles.find((c) => c.id === circleId));
    setCurrentUser(getCurrentUser() || mockCurrentUser);
    setMessages(getMessagesByCircle(circleId));
  }, [circleId]);

  const isMember = currentUser ? circle?.members.some((m) => m.id === currentUser.id) : false;
  const isFull = (circle?.members?.length ?? 0) >= (circle?.maxMembers || 0);

  const handleJoin = useCallback(() => {
    if (!currentUser) return;
    const success = joinCircle(currentUser.id, circleId);
    if (success) {
      setCurrentUser(getCurrentUser());
      const data = getStoredData();
      setCircle(data.circles.find((c) => c.id === circleId));
    }
  }, [currentUser, circleId]);

  const handleLeave = useCallback(() => {
    if (!currentUser) return;
    leaveCircle(currentUser.id, circleId);
    setCurrentUser(getCurrentUser());
    const data = getStoredData();
    setCircle(data.circles.find((c) => c.id === circleId));
  }, [currentUser, circleId]);

  const handleSendMessage = useCallback(() => {
    if (!currentUser || !inputValue.trim() || !circleId) return;
    const msg = addMessage(circleId, currentUser.id, inputValue.trim());
    if (msg) {
      setInputValue("");
      setMessages((prev) => [...prev, msg]);
    }
  }, [currentUser, inputValue, circleId]);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSendMessage();
  };

  if (!circle) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="text-center px-4">
          <h1 className="text-4xl font-display font-bold text-ink mb-4">Circle Not Found</h1>
          <p className="text-ink-muted mb-6">The circle you're looking for doesn't exist.</p>
          <Link href="/circles">
            <Button>Browse Circles</Button>
          </Link>
        </div>
      </div>
    );
  }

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
                <Send size={18} strokeWidth={2} />
              </a>
              <a href="/profile" className="p-2 text-ink-muted hover:text-crimson">
                <Users size={18} strokeWidth={2} />
              </a>
            </div>

            <Link href="/circles" className="md:hidden p-1.5 text-ink hover:text-ink/80">
              <ChevronRight size={18} strokeWidth={2} />
            </Link>
          </div>
        </div>
      </nav>

      <main className="pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid lg:grid-cols-4 gap-8">
            <div className="lg:col-span-3 space-y-8">
              <div className="relative aspect-video overflow-hidden rounded-2xl border border-border">
                <div className="absolute inset-0 bg-gradient-to-b from-black/70 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-surface via-transparent to-transparent">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                      <Badge variant={isFull ? "deep" : "default"}>
                        {circle.members.length}/{circle.maxMembers} members
                      </Badge>
                      <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight mt-2 mb-3">
                        {circle.name}
                      </h1>
                      <p className="text-lg text-ink-muted leading-relaxed">
                        {circle.description}
                      </p>
                    </div>
                    <div className="flex items-end gap-3">
                      {!currentUser ? (
                        <Link href="/profile">
                          <Button variant="outline" size="sm">View Profile</Button>
                        </Link>
                      ) : isMember ? (
                        <Button variant="outline" size="sm" onClick={handleLeave}>
                          Leave Circle
                        </Button>
                      ) : isFull ? (
                        <Button variant="ghost" size="sm" disabled>
                          Full
                        </Button>
                      ) : (
                        <Button size="sm" onClick={handleJoin}>
                          Join Circle
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                {circle.interests.map((interest) => (
                  <Badge key={interest} variant="default" className="px-4 py-2 text-sm">
                    {interest}
                  </Badge>
                ))}
              </div>

              <div className="bg-surface-3 border border-border rounded-xl p-6">
                <div className="flex items-center gap-3 mb-6">
                  <Users size={20} strokeWidth={2} className="text-crimson" />
                  <h2 className="text-xl font-display font-semibold text-ink">Members ({circle.members.length})</h2>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {circle.members.map((member) => (
                    <div
                      key={member.id}
                      className="flex flex-col items-center gap-2"
                    >
                      <div className="w-12 h-12 rounded-full border border-border bg-surface-3 flex items-center justify-center">
                        <span className="text-sm font-bold text-ink">{member.initials}</span>
                      </div>
                      <p className="text-sm font-medium text-ink">{member.name}</p>
                      <p className="text-xs text-ink-muted">{member.course}</p>
                    </div>
                  ))}
                </div>
              </div>

              {circle.eventId && (
                <div className="bg-surface-3 border border-border rounded-xl p-6">
                  <div className="flex items-center gap-3 mb-6">
                    <Clock size={20} strokeWidth={2} className="text-crimson" />
                    <h2 className="text-xl font-display font-semibold text-ink">Linked Event</h2>
                  </div>
                  <div className="flex items-center gap-4">
                    <Image
                      src={"/posters/hero-poster.svg"}
                      alt="Event"
                      width={64}
                      height={64}
                      className="w-16 h-16 rounded-xl object-cover"
                      unoptimized
                    />
                    <div>
                      <p className="text-sm font-medium text-ink">Event linked to this circle</p>
                      <p className="text-xs text-ink-muted">{circle.eventId}</p>
                    </div>
                    <Link href={`/events/${circle.eventId}`} className="ml-auto text-xs font-medium text-crimson hover:text-crimson/80">
                      View Event <ChevronRight size={14} strokeWidth={2} />
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-1 space-y-6">
              <Card padded={false}>
                <div className="p-6">
                  <h2 className="text-lg font-display font-semibold text-ink mb-4">Circle Chat</h2>
                  <div className="h-64 overflow-y-auto space-y-4 mb-4 border-b border-border pb-4">
                    {messages.length > 0 ? (
                      messages.map((msg) => {
                        const senderObj = circle?.members.find(
                          (m) => m.id === msg.senderId
                        );
                        const sender = senderObj ? senderObj.name : "Unknown";
                        const isOwn = currentUser?.id === msg.senderId;
                        return (
                          <div
                            key={msg.id}
                            className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
                          >
                            <div
                              className={`max-w-[80%] p-3 rounded-2xl ${
                                isOwn
                                  ? "bg-crimson text-ink"
                                  : "bg-surface-4 border border-border text-ink"
                              }`}
                            >
                              <p className="text-sm">{msg.content}</p>
                              <p className="text-[10px] text-ink-muted mt-1">
                                {sender}
                              </p>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="flex items-center justify-center h-full text-ink-muted text-sm">
                        No messages yet. Start the conversation!
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Type a message..."
                      className="flex-1 px-4 py-3 rounded-lg bg-surface-4 border border-border text-ink focus:outline-none focus:border-crimson/50"
                    />
                    <Button
                      size="sm"
                      className="px-4"
                      onClick={handleSendMessage}
                      disabled={!inputValue.trim()}
                    >
                      <Send size={16} strokeWidth={2} />
                    </Button>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
