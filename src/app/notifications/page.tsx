"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Bell, Clock, User, Mail, Activity, Menu, Users } from "lucide-react";
import { getStoredData, getCurrentUser, markNotificationRead } from "@/lib/storage";
import type { Notification } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { mockCurrentUser } from "@/data/mock-data";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(mockCurrentUser);

  useEffect(() => {
    const data = getStoredData();
    const storedUser = getCurrentUser();
    setCurrentUser(storedUser || mockCurrentUser);
    const userNotifs = storedUser
      ? data.notifications.filter((n) => n.userId === storedUser.id)
      : [];
    setNotifications(userNotifs);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkRead = (id: string) => {
    markNotificationRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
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
          <motion.h1
            className="text-4xl font-display font-bold tracking-tight mb-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Notifications
          </motion.h1>
          <p className="text-ink-muted mb-8">
            {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
          </p>

          <div className="space-y-3">
            {notifications.length > 0 ? (
              notifications.map((notif) => {
                const iconMap: Record<string, any> = {
                  circle_invite: <Users size={18} strokeWidth={2} className="text-crimson" />,
                  event_reminder: <Clock size={18} strokeWidth={2} className="text-crimson" />,
                  success: <Activity size={18} strokeWidth={2} className="text-crimson" />,
                  info: <Bell size={18} strokeWidth={2} className="text-ink-muted" />,
                  warning: <Mail size={18} strokeWidth={2} className="text-ink-muted" />,
                };
                const Icon = iconMap[notif.type] || <Bell size={18} strokeWidth={2} />;
                return (
                  <motion.div
                    key={notif.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`group cursor-pointer flex items-start gap-4 p-4 rounded-xl border transition-colors ${
                      !notif.read
                        ? "border-crimson/20 bg-crimson/5"
                        : "border-border hover:bg-surface-4"
                    }`}
                    onClick={() => {
                      if (!notif.read) handleMarkRead(notif.id);
                      if (notif.actionUrl) {
                        // Navigation handled by link
                      }
                    }}
                  >
                    <div className="p-2 rounded-lg bg-surface-3 flex items-center justify-center">
                      {Icon}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="font-medium text-ink">{notif.title}</h3>
                        <span className="text-xs text-ink-muted">
                          {new Date(notif.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-ink-muted">{notif.message}</p>
                      {notif.actionUrl && (
                        <Link
                          href={notif.actionUrl}
                          className="text-xs font-medium text-crimson mt-2 inline-block"
                        >
                          View details
                        </Link>
                      )}
                    </div>
                    {!notif.read && (
                      <div className="w-2 h-2 rounded-full bg-crimson" />
                    )}
                  </motion.div>
                )
              })
            ) : (
              <div className="text-center py-20">
                <Bell size={48} strokeWidth={2} className="mx-auto mb-4 text-ink-muted" />
                <h3 className="text-lg font-medium text-ink mb-2">No notifications</h3>
                <p className="text-ink-muted">You're all caught up.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
