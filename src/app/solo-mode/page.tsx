"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, MessageCircle, Search, SlidersHorizontal, Sparkles, Users, X } from "lucide-react";
import { Shell } from "@/components/layout/shell";
import { Button } from "@/components/ui/button";
import {
  addNotification,
  createCircle,
  getCurrentUser,
  getStoredData,
  joinCircle,
  acceptConnectionRequest,
  addPersonMessage,
  getConnectionRequest,
  getConnectionRequests,
  getPersonMessages,
  sendConnectionRequest,
} from "@/lib/storage";
import type { Circle, ConnectionRequest, Event, PersonMessage, User } from "@/types";
import { mockUsers, mockEvents, mockCircles, mockCurrentUser } from "@/data/mock-data";

const avatarColors = [
  "bg-[#7047EB] text-white",
  "bg-[#FF5964] text-white",
  "bg-[#FFD166] text-[#10152C]",
  "bg-[#67DCC0] text-[#10152C]",
  "bg-[#EAE5FF] text-[#7047EB]",
];

function getCompatibility(currentUser: User | null, person: User) {
  if (!currentUser) return 58;
  const sharedInterests = person.interests.filter((interest) =>
    currentUser.interests.some((item) => item.toLowerCase() === interest.toLowerCase())
  ).length;
  const sharedCategories = (person.preferredCategories || []).filter((category) =>
    (currentUser.preferredCategories || []).includes(category)
  ).length;
  const personEvents = person.plannedEvents?.length
    ? person.plannedEvents
    : person.eventId
      ? [person.eventId]
      : [];
  const currentEvents = currentUser.plannedEvents?.length
    ? currentUser.plannedEvents
    : currentUser.eventId
      ? [currentUser.eventId]
      : [];
  const sharedEvents = personEvents.filter((eventId) => currentEvents.includes(eventId)).length;
  const sharedSocialPreference =
    person.socialPreference && person.socialPreference === currentUser.socialPreference ? 12 : 0;

  return Math.min(96, 42 + sharedInterests * 8 + sharedCategories * 7 + sharedEvents * 14 + sharedSocialPreference);
}

export default function SoloModePage() {
  const [events, setEvents] = useState<Event[]>(mockEvents);
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [circles, setCircles] = useState<Circle[]>(mockCircles);
  const [currentUser, setCurrentUser] = useState<User | null>(mockCurrentUser);
  const [college, setCollege] = useState("all");
  const [interest, setInterest] = useState("all");
  const [category, setCategory] = useState("all");
  const [minimumCompatibility, setMinimumCompatibility] = useState(0);
  const [circleAvailability, setCircleAvailability] = useState("all");
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [connections, setConnections] = useState<ConnectionRequest[]>([]);
  const [activeMessagePerson, setActiveMessagePerson] = useState<string | null>(null);
  const [messageDraft, setMessageDraft] = useState("");
  const [personMessages, setPersonMessages] = useState<PersonMessage[]>([]);
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newEventId, setNewEventId] = useState("");
  const [newInterests, setNewInterests] = useState("");
  const [newMaxMembers, setNewMaxMembers] = useState(6);

  useEffect(() => {
    const data = getStoredData();
    setEvents(data.events);
    setUsers(data.users);
    setCircles(data.circles);
    setCurrentUser(getCurrentUser());
    setConnections(getConnectionRequests());
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const colleges = useMemo(
    () => [...new Set(users.map((user) => user.university))].sort(),
    [users]
  );
  const interests = useMemo(
    () => [...new Set(users.flatMap((user) => user.interests))].sort(),
    [users]
  );
  const categories = useMemo(
    () => [...new Set(events.map((event) => event.category))].sort(),
    [events]
  );

  const matchingPeople = useMemo(() => {
    return users
      .filter((person) => person.id !== currentUser?.id)
      .filter((person) => college === "all" || person.university === college)
      .filter((person) => interest === "all" || person.interests.includes(interest))
      .filter((person) => {
        if (category === "all") return true;
        const eventIds = person.plannedEvents?.length
          ? person.plannedEvents
          : person.eventId
            ? [person.eventId]
            : [];
        return eventIds.some((eventId) =>
          events.find((event) => event.id === eventId)?.category === category
        );
      })
      .filter((person) => getCompatibility(currentUser, person) >= minimumCompatibility)
      .filter((person) => {
        if (!search.trim()) return true;
        const haystack = `${person.name} ${person.course} ${person.university} ${person.interests.join(" ")}`.toLowerCase();
        return haystack.includes(search.toLowerCase().trim());
      })
      .sort((a, b) => getCompatibility(currentUser, b) - getCompatibility(currentUser, a));
  }, [users, currentUser, college, interest, category, minimumCompatibility, search, events]);

  const visibleCircles = useMemo(() => {
    return circles.filter((circle) => {
      if (interest !== "all" && !circle.interests.includes(interest)) return false;
      if (category !== "all") {
        const event = events.find((item) => item.id === circle.eventId);
        if (event?.category !== category) return false;
      }
      if (circleAvailability === "open") return circle.members.length < circle.maxMembers;
      if (circleAvailability === "joined") {
        return Boolean(currentUser && circle.members.some((member) => member.id === currentUser.id));
      }
      return true;
    });
  }, [circles, interest, category, circleAvailability, currentUser, events]);

  const handleConnect = (person: User) => {
    if (!currentUser) {
      setToast("Create or select a profile before connecting.");
      return;
    }
    const request = sendConnectionRequest(currentUser.id, person.id);
    setConnections(getConnectionRequests());
    setToast(
      request?.status === "accepted"
        ? `You are now connected with ${person.name}.`
        : `Connection request sent to ${person.name}.`
    );
  };

  const handleAccept = (person: User) => {
    const request = getConnectionRequest(currentUser?.id || "", person.id);
    if (!request) return;
    acceptConnectionRequest(request.id);
    setConnections(getConnectionRequests());
    setToast(`${person.name} is now in your circle.`);
  };

  const openMessages = (person: User) => {
    const request = getConnectionRequest(currentUser?.id || "", person.id);
    if (!request) return;
    setActiveMessagePerson(person.id);
    setPersonMessages(getPersonMessages(request.id));
  };

  const handleSendPersonMessage = (person: User) => {
    if (!currentUser) return;
    const request = getConnectionRequest(currentUser.id, person.id);
    if (!request || request.status !== "accepted") {
      setToast("You can message after the connection is accepted.");
      return;
    }
    const message = addPersonMessage(request.id, currentUser.id, messageDraft);
    if (message) {
      setPersonMessages(getPersonMessages(request.id));
      setMessageDraft("");
    }
  };

  const clearFilters = () => {
    setCollege("all");
    setInterest("all");
    setCategory("all");
    setMinimumCompatibility(0);
    setCircleAvailability("all");
    setSearch("");
  };

  const handleJoin = (circle: Circle) => {
    if (!currentUser) {
      setToast("Create or select a profile before joining.");
      return;
    }
    if (circle.members.some((member) => member.id === currentUser.id)) {
      setToast(`You are already in ${circle.name}.`);
      return;
    }
    if (circle.members.length >= circle.maxMembers) {
      setToast(`${circle.name} is full.`);
      return;
    }
    if (joinCircle(currentUser.id, circle.id)) {
      setCircles(getStoredData().circles);
      setCurrentUser(getCurrentUser());
      addNotification({
        userId: currentUser.id,
        title: "You joined a circle",
        message: `Welcome to ${circle.name}.`,
        type: "success",
        read: false,
        actionUrl: `/circles/${circle.id}`,
      });
      setToast(`You're in! Welcome to ${circle.name}.`);
    }
  };

  const handleCreateCircle = (event: FormEvent) => {
    event.preventDefault();
    if (!currentUser) {
      setToast("Create or select a profile before creating a circle.");
      return;
    }
    if (!newName.trim() || !newDescription.trim() || !newEventId) {
      setToast("Add a name, description and event.");
      return;
    }
    const interestsList = newInterests
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    const circle = createCircle(
      currentUser.id,
      newName.trim(),
      newDescription.trim(),
      interestsList.length ? interestsList : ["student community"],
      newMaxMembers,
      newEventId,
      false
    );
    if (circle) {
      setCircles(getStoredData().circles);
      setCurrentUser(getCurrentUser());
      addNotification({
        userId: currentUser.id,
        title: "Circle created",
        message: `${circle.name} is ready for new members.`,
        type: "success",
        read: false,
        actionUrl: `/circles/${circle.id}`,
      });
      setToast(`${circle.name} was created and is now live.`);
      setCreateOpen(false);
      setNewName("");
      setNewDescription("");
      setNewEventId("");
      setNewInterests("");
      setNewMaxMembers(6);
    }
  };

  const scrollToPeople = () =>
    document.getElementById("find-your-people")?.scrollIntoView({ behavior: "smooth" });

  return (
    <Shell>
      {toast && (
        <div className="fixed right-4 top-24 z-[70] flex max-w-sm items-center gap-3 rounded-2xl bg-[#10152C] px-5 py-4 text-sm font-bold text-white shadow-[0_16px_40px_rgba(16,21,44,.24)]">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-[#67DCC0] text-[#10152C]"><Check size={16} /></span>
          {toast}
        </div>
      )}

      <section className="overflow-hidden bg-[#10152C] text-white">
        <div className="relative mx-auto max-w-[1380px] px-5 py-16 sm:px-7 sm:py-20 lg:px-10 lg:py-24">
          <div className="absolute right-[8%] top-10 h-44 w-44 rounded-full border border-[#7047EB]/70" />
          <div className="absolute right-[2%] top-28 h-24 w-24 rounded-full bg-[#FF5964]/20 blur-2xl" />
          <div className="relative max-w-4xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/8 px-3 py-2 text-xs font-black uppercase tracking-[0.14em] text-[#67DCC0]">
              <Sparkles size={14} /> Solo Mode
            </div>
            <h1 className="mt-6 max-w-3xl text-[clamp(3.4rem,8vw,7.5rem)] font-black leading-[0.88] tracking-[-0.075em]">
              Going solo? <span className="text-[#FF5964]">Not anymore.</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-white/68 sm:text-xl">
              Meet students who share your interests and find your people before the event begins.
            </p>
            <Button onClick={scrollToPeople} size="lg" className="mt-8 h-14 rounded-full bg-[#FFD166] px-7 text-[#10152C] shadow-[0_16px_36px_rgba(255,209,102,.16)] hover:bg-white">
              Find My Circle <ArrowRight size={18} className="ml-2" />
            </Button>
          </div>
        </div>
      </section>

      <section id="find-your-people" className="bg-[#F7F7FB] py-14 sm:py-18">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-7 lg:px-10">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#7047EB]">People near your plans</p>
              <h2 className="mt-2 text-3xl font-black tracking-[-0.055em] text-[#10152C] sm:text-5xl">Find your people</h2>
            </div>
            <div className="relative w-full lg:w-[320px]">
              <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#697087]" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search students or interests" className="h-12 w-full rounded-full border border-[#10152C]/10 bg-white pl-11 pr-4 text-sm text-[#10152C] outline-none focus:border-[#7047EB]/50" />
            </div>
          </div>

          <div className="mt-7 rounded-[24px] border border-[#10152C]/8 bg-white p-4 shadow-[0_12px_30px_rgba(16,21,44,.05)]">
            <div className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-[0.12em] text-[#697087]"><SlidersHorizontal size={15} /> Match filters</div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <select value={college} onChange={(event) => setCollege(event.target.value)} className="h-11 rounded-xl border border-[#10152C]/10 bg-[#F7F7FB] px-3 text-sm text-[#10152C]">
                <option value="all">All colleges</option>
                {colleges.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
              <select value={interest} onChange={(event) => setInterest(event.target.value)} className="h-11 rounded-xl border border-[#10152C]/10 bg-[#F7F7FB] px-3 text-sm text-[#10152C]">
                <option value="all">Any interest</option>
                {interests.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
              <select value={category} onChange={(event) => setCategory(event.target.value)} className="h-11 rounded-xl border border-[#10152C]/10 bg-[#F7F7FB] px-3 text-sm text-[#10152C]">
                <option value="all">Any category</option>
                {categories.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
              <select value={minimumCompatibility} onChange={(event) => setMinimumCompatibility(Number(event.target.value))} className="h-11 rounded-xl border border-[#10152C]/10 bg-[#F7F7FB] px-3 text-sm text-[#10152C]">
                <option value={0}>All compatibility</option>
                <option value={70}>70% and above</option>
                <option value={80}>80% and above</option>
                <option value={90}>90% and above</option>
              </select>
              <select value={circleAvailability} onChange={(event) => setCircleAvailability(event.target.value)} className="h-11 rounded-xl border border-[#10152C]/10 bg-[#F7F7FB] px-3 text-sm text-[#10152C]">
                <option value="all">All circles</option>
                <option value="open">Available circles</option>
                <option value="joined">My circles</option>
              </select>
            </div>
            {(college !== "all" || interest !== "all" || category !== "all" || minimumCompatibility > 0 || circleAvailability !== "all" || search) && (
              <button type="button" onClick={clearFilters} className="mt-3 inline-flex items-center gap-1 text-xs font-black text-[#7047EB]"><X size={13} /> Clear filters</button>
            )}
          </div>

          {matchingPeople.length ? (
            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {matchingPeople.map((person, index) => {
                const compatibility = getCompatibility(currentUser, person);
                const plannedEvents = (person.plannedEvents?.length ? person.plannedEvents : person.eventId ? [person.eventId] : [])
                  .map((eventId) => events.find((event) => event.id === eventId)?.title)
                  .filter(Boolean);
                const sharedInterests = person.interests.filter((item) =>
                  currentUser?.interests.some((interest) => interest.toLowerCase() === item.toLowerCase())
                );
                const matchReason = sharedInterests.length
                  ? `Good match for ${sharedInterests.slice(0, 2).join(" and ")}`
                  : plannedEvents.length
                    ? `Plans to attend ${plannedEvents[0]}`
                    : person.socialPreference === currentUser?.socialPreference
                      ? "You prefer the same kind of group"
                      : "A compatible new person to meet";
                const connectionRequest = connections.find(
                  (request) =>
                    (request.fromUserId === (currentUser?.id || "") && request.toUserId === person.id) ||
                    (request.fromUserId === person.id && request.toUserId === (currentUser?.id || ""))
                );
                const connectionAccepted = connectionRequest?.status === "accepted";
                return (
                  <article key={person.id} className="group overflow-hidden rounded-[24px] border border-[#10152C]/8 bg-white shadow-[0_14px_36px_rgba(16,21,44,.06)] transition hover:-translate-y-1 hover:shadow-[0_20px_44px_rgba(16,21,44,.11)]">
                    <div className="p-5">
                      <div className="flex items-start justify-between">
                        <div className={`grid h-14 w-14 place-items-center rounded-full text-base font-black ${avatarColors[index % avatarColors.length]}`}>{person.initials}</div>
                        <div className="rounded-full bg-[#67DCC0]/25 px-3 py-1.5 text-xs font-black text-[#247B68]">{compatibility}% match</div>
                      </div>
                      <h3 className="mt-4 text-xl font-black tracking-[-0.035em] text-[#10152C]">{person.name}</h3>
                      <p className="mt-1 text-xs font-bold text-[#697087]">{person.course} · {person.year}</p>
                      <p className="mt-1 text-xs text-[#7047EB]">{person.university}</p>
                      <p className="mt-4 line-clamp-3 min-h-15 text-sm leading-6 text-[#697087]">{person.bio}</p>
                      <p className="mt-3 rounded-xl bg-[#67DCC0]/12 px-3 py-2 text-xs font-bold leading-5 text-[#247B68]">{matchReason}</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {person.interests.slice(0, 3).map((item) => (
                          <span key={item} className="rounded-full bg-[#F1F0F7] px-2.5 py-1 text-[11px] font-bold text-[#10152C]">{item}</span>
                        ))}
                      </div>
                      {plannedEvents.length > 0 && (
                        <p className="mt-4 border-t border-[#10152C]/8 pt-3 text-xs leading-5 text-[#697087]">
                          <span className="font-black text-[#10152C]">Attending:</span> {plannedEvents.slice(0, 2).join(" · ")}
                        </p>
                      )}
                      <div className="mt-4 flex flex-wrap gap-2 border-t border-[#10152C]/8 pt-4">
                        {!connectionRequest && (
                          <Button onClick={() => handleConnect(person)} size="sm" className="rounded-full bg-[#7047EB] px-4 text-white">
                            Connect
                          </Button>
                        )}
                        {connectionRequest?.status === "pending" && (
                          <>
                            <Button disabled size="sm" className="rounded-full bg-[#F1F0F7] px-4 text-[#697087]">
                              Request sent
                            </Button>
                            <Button onClick={() => handleAccept(person)} size="sm" variant="outline" className="rounded-full px-3">
                              Accept
                            </Button>
                          </>
                        )}
                        {connectionAccepted && (
                          <Button
                            onClick={() => openMessages(person)}
                            size="sm"
                            className="rounded-full bg-[#67DCC0] px-4 text-[#10152C]"
                          >
                            <MessageCircle size={15} className="mr-1.5" /> Message
                          </Button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-7 rounded-[24px] border border-dashed border-[#7047EB]/25 bg-white px-6 py-14 text-center">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#EAE5FF] text-[#7047EB]"><Users size={22} /></div>
              <h3 className="mt-4 text-xl font-black text-[#10152C]">No people match those filters yet</h3>
              <p className="mt-2 text-sm text-[#697087]">Try a broader interest or lower the compatibility threshold.</p>
              <Button variant="outline" onClick={clearFilters} className="mt-5 rounded-full">Clear filters</Button>
            </div>
          )}
        </div>
      </section>

      <section className="bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-7 lg:px-10">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#FF5964]">Join the group</p>
              <h2 className="mt-2 text-3xl font-black tracking-[-0.055em] text-[#10152C] sm:text-5xl">Available circles</h2>
            </div>
            <Button onClick={() => setCreateOpen(true)} className="rounded-full bg-[#7047EB] px-6 text-white hover:bg-[#5430C9]">Create a circle</Button>
          </div>

          {visibleCircles.length ? (
            <div className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {visibleCircles.map((circle) => {
                const event = events.find((item) => item.id === circle.eventId);
                const joined = Boolean(currentUser && circle.members.some((member) => member.id === currentUser.id));
                const full = circle.members.length >= circle.maxMembers;
                return (
                  <article key={circle.id} className="rounded-[24px] border border-[#10152C]/8 bg-[#F7F7FB] p-5">
                    {event && (
                      <div className="mb-4 flex items-center justify-between rounded-[16px] bg-white px-3 py-2.5">
                        <div className="min-w-0">
                          <p className="text-[10px] font-black uppercase tracking-[0.12em] text-[#7047EB]">{event.category}</p>
                          <p className="mt-1 truncate text-xs font-black text-[#10152C]">{event.title}</p>
                        </div>
                        <span className="ml-3 shrink-0 rounded-full bg-[#EAE5FF] px-2.5 py-1 text-[10px] font-black text-[#7047EB]">{event.date.split(",")[0]}</span>
                      </div>
                    )}
                    <h3 className="text-xl font-black tracking-[-0.035em] text-[#10152C]">{circle.name}</h3>
                    <p className="mt-2 min-h-12 text-sm leading-6 text-[#697087]">{circle.description}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {circle.interests.slice(0, 4).map((item) => (
                        <span key={item} className="rounded-full bg-[#EAE5FF] px-2.5 py-1 text-[11px] font-bold text-[#7047EB]">{item}</span>
                      ))}
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-[#10152C]/8 pt-4">
                      <div className="flex items-center">
                        <div className="flex -space-x-2">
                          {circle.members.slice(0, 4).map((member, index) => (
                            <span key={member.id} className={`grid h-8 w-8 place-items-center rounded-full border-2 border-[#F7F7FB] text-[10px] font-black ${avatarColors[index % avatarColors.length]}`}>{member.initials}</span>
                          ))}
                        </div>
                        <span className="ml-3 text-xs font-bold text-[#697087]">{circle.members.length}/{circle.maxMembers} members</span>
                      </div>
                      <Button onClick={() => handleJoin(circle)} disabled={joined || full} className={`rounded-full px-4 ${joined ? "bg-[#67DCC0] text-[#10152C]" : full ? "bg-[#10152C]/10 text-[#697087]" : "bg-[#FF5964] text-white hover:bg-[#D74651]"}`}>
                        {joined ? "Joined" : full ? "Full" : "Join"}
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-7 rounded-[24px] border border-dashed border-[#7047EB]/25 bg-[#F7F7FB] px-6 py-14 text-center">
              <h3 className="text-xl font-black text-[#10152C]">No circles match this view</h3>
              <p className="mt-2 text-sm text-[#697087]">Clear your circle filters or create the first circle for this event.</p>
              <Button onClick={() => setCreateOpen(true)} className="mt-5 rounded-full bg-[#7047EB] text-white">Create a circle</Button>
            </div>
          )}
        </div>
      </section>

      {activeMessagePerson && (
        (() => {
          const messagePerson = users.find((person) => person.id === activeMessagePerson);
          const connectionRequest = getConnectionRequest(currentUser?.id || "", activeMessagePerson);
          if (!messagePerson || connectionRequest?.status !== "accepted") return null;
          return (
            <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[#10152C]/70 px-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={`Private chat with ${messagePerson.name}`}>
              <div className="flex h-[min(680px,88vh)] w-full max-w-lg flex-col overflow-hidden rounded-[28px] bg-white shadow-[0_30px_80px_rgba(16,21,44,.28)]">
                <div className="flex items-center justify-between border-b border-[#10152C]/8 px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="grid h-11 w-11 place-items-center rounded-full bg-[#7047EB] text-sm font-black text-white">{messagePerson.initials}</div>
                    <div>
                      <h2 className="text-base font-black text-[#10152C]">{messagePerson.name}</h2>
                      <p className="text-xs text-[#697087]">Private chat · Connected</p>
                    </div>
                  </div>
                  <button type="button" aria-label="Close chat" onClick={() => setActiveMessagePerson(null)} className="grid h-10 w-10 place-items-center rounded-full bg-[#F1F0F7] text-[#10152C]">
                    <X size={18} />
                  </button>
                </div>
                <div className="flex-1 space-y-3 overflow-y-auto bg-[#F7F7FB] p-5">
                  {personMessages.length ? personMessages.map((message) => (
                    <div key={message.id} className={`max-w-[78%] rounded-2xl px-4 py-3 text-sm ${message.senderId === currentUser?.id ? "ml-auto rounded-br-md bg-[#7047EB] text-white" : "rounded-bl-md bg-white text-[#10152C] shadow-[0_8px_20px_rgba(16,21,44,.06)]"}`}>
                      {message.content}
                    </div>
                  )) : (
                    <div className="flex h-full items-center justify-center text-center">
                      <div>
                        <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#EAE5FF] text-[#7047EB]"><MessageCircle size={20} /></div>
                        <p className="mt-3 text-sm font-bold text-[#10152C]">Start your private chat</p>
                        <p className="mt-1 text-xs text-[#697087]">Say hello to {messagePerson.name}.</p>
                      </div>
                    </div>
                  )}
                </div>
                <form
                  className="flex gap-3 border-t border-[#10152C]/8 p-4"
                  onSubmit={(event) => {
                    event.preventDefault();
                    handleSendPersonMessage(messagePerson);
                  }}
                >
                  <input
                    value={messageDraft}
                    onChange={(event) => setMessageDraft(event.target.value)}
                    placeholder="Write a private message..."
                    className="h-12 min-w-0 flex-1 rounded-full border border-[#10152C]/10 bg-[#F7F7FB] px-4 text-sm outline-none focus:border-[#7047EB]/50"
                  />
                  <Button type="submit" className="h-12 rounded-full bg-[#10152C] px-5 text-white">Send</Button>
                </form>
              </div>
            </div>
          );
        })()
      )}

      {createOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#10152C]/70 px-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Create a circle">
          <form onSubmit={handleCreateCircle} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[28px] bg-white p-6 shadow-[0_30px_80px_rgba(16,21,44,.28)] sm:p-8">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.14em] text-[#7047EB]">New group</p>
                <h2 className="mt-2 text-3xl font-black tracking-[-0.05em] text-[#10152C]">Create a circle</h2>
              </div>
              <button type="button" aria-label="Close" onClick={() => setCreateOpen(false)} className="grid h-10 w-10 place-items-center rounded-full bg-[#F1F0F7] text-[#10152C]"><X size={18} /></button>
            </div>
            <div className="mt-6 space-y-4">
              <label className="block text-sm font-black text-[#10152C]">Circle name
                <input value={newName} onChange={(event) => setNewName(event.target.value)} placeholder="Late Night Makers" className="mt-2 h-12 w-full rounded-xl border border-[#10152C]/10 px-4 font-normal outline-none focus:border-[#7047EB]/50" />
              </label>
              <label className="block text-sm font-black text-[#10152C]">Description
                <textarea value={newDescription} onChange={(event) => setNewDescription(event.target.value)} placeholder="What brings this group together?" rows={3} className="mt-2 w-full rounded-xl border border-[#10152C]/10 px-4 py-3 font-normal outline-none focus:border-[#7047EB]/50" />
              </label>
              <label className="block text-sm font-black text-[#10152C]">Associated event
                <select value={newEventId} onChange={(event) => setNewEventId(event.target.value)} className="mt-2 h-12 w-full rounded-xl border border-[#10152C]/10 px-4 font-normal outline-none focus:border-[#7047EB]/50">
                  <option value="">Select an event</option>
                  {events.map((event) => <option key={event.id} value={event.id}>{event.title}</option>)}
                </select>
              </label>
              <label className="block text-sm font-black text-[#10152C]">Interests
                <input value={newInterests} onChange={(event) => setNewInterests(event.target.value)} placeholder="coding, design, music" className="mt-2 h-12 w-full rounded-xl border border-[#10152C]/10 px-4 font-normal outline-none focus:border-[#7047EB]/50" />
                <span className="mt-1 block text-xs font-normal text-[#697087]">Separate interests with commas.</span>
              </label>
              <label className="block text-sm font-black text-[#10152C]">Maximum members
                <input type="number" min={2} max={20} value={newMaxMembers} onChange={(event) => setNewMaxMembers(Number(event.target.value))} className="mt-2 h-12 w-full rounded-xl border border-[#10152C]/10 px-4 font-normal outline-none focus:border-[#7047EB]/50" />
              </label>
            </div>
            <div className="mt-7 flex gap-3">
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)} className="rounded-full">Cancel</Button>
              <Button type="submit" className="flex-1 rounded-full bg-[#7047EB] text-white">Create circle</Button>
            </div>
          </form>
        </div>
      )}
    </Shell>
  );
}
