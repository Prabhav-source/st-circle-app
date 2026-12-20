import type {
  StoredData,
  User,
  Event,
  Circle,
  Registration,
  SavedEvent,
  Notification,
  Activity,
  Message,
  ConnectionRequest,
  PersonMessage,
} from "@/types";
import { mockUsers, mockEvents, mockCircles, mockCurrentUser } from "@/data/mock-data";

const STORAGE_KEY = "st-circle-data";

export interface LegacyStoredData {
  users: any[];
  events: any[];
  circles: any[];
  currentUser: any | null;
}

const defaultData: StoredData = {
  users: mockUsers,
  events: mockEvents,
  circles: mockCircles,
  registrations: [],
  savedEvents: [],
  notifications: [
    {
      id: "notif-welcome",
      userId: mockCurrentUser.id,
      title: "Welcome to st. CIRCLE",
      message: "Discover events and find your circle.",
      type: "info",
      read: false,
      createdAt: "2024-10-27T10:00:00Z",
      actionUrl: "/events",
    },
  ],
  activities: [],
  messages: [],
  currentUser: mockCurrentUser,
};

export function getStoredData(): StoredData {
  if (typeof window === "undefined") {
    return defaultData;
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return defaultData;
    }
    const parsed = JSON.parse(raw);

    // Upgrade older/stale local data that may contain empty arrays.
    if (
      !Array.isArray(parsed.users) ||
      parsed.users.length === 0 ||
      !Array.isArray(parsed.events) ||
      parsed.events.length === 0
    ) {
      return defaultData;
    }

    const data: StoredData = {
      users: [
        ...mockUsers.map((defaultUser) => {
          const storedUser = Array.isArray(parsed.users)
            ? parsed.users.find((user: User) => user.id === defaultUser.id)
            : undefined;
          return storedUser ? { ...defaultUser, ...storedUser } : defaultUser;
        }),
        ...(Array.isArray(parsed.users)
          ? parsed.users.filter((user: User) => !mockUsers.some((defaultUser) => defaultUser.id === user.id))
          : []),
      ],
      events: [
        ...mockEvents.map((defaultEvent) => {
          const storedEvent = Array.isArray(parsed.events)
            ? parsed.events.find((event: Event) => event.id === defaultEvent.id)
            : undefined;
          return storedEvent
            ? {
                ...defaultEvent,
                attendeeCount: storedEvent.attendeeCount ?? defaultEvent.attendeeCount,
                attendees: Array.isArray(storedEvent.attendees)
                  ? storedEvent.attendees
                  : defaultEvent.attendees,
              }
            : defaultEvent;
        }),
        ...(Array.isArray(parsed.events)
          ? parsed.events.filter((event: Event) => !mockEvents.some((defaultEvent) => defaultEvent.id === event.id))
          : []),
      ],
      circles: [
        ...mockCircles.map((defaultCircle) => {
          const storedCircle = Array.isArray(parsed.circles)
            ? parsed.circles.find((circle: Circle) => circle.id === defaultCircle.id)
            : undefined;
          return storedCircle
            ? {
                ...defaultCircle,
                members: Array.isArray(storedCircle.members)
                  ? storedCircle.members
                  : defaultCircle.members,
                maxMembers: storedCircle.maxMembers ?? defaultCircle.maxMembers,
              }
            : defaultCircle;
        }),
        ...(Array.isArray(parsed.circles)
          ? parsed.circles.filter((circle: Circle) => !mockCircles.some((defaultCircle) => defaultCircle.id === circle.id))
          : []),
      ],
      registrations: parsed.registrations || [],
      savedEvents: parsed.savedEvents || [],
      notifications: parsed.notifications || [],
      activities: parsed.activities || [],
      messages: parsed.messages || [],
      currentUser: parsed.currentUser
        ? { ...mockCurrentUser, ...parsed.currentUser }
        : mockCurrentUser,
    };

    return data;
  } catch {
    return defaultData;
  }
}

export function saveStoredData(data: StoredData): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Silently fail if localStorage is unavailable
  }
}

export function initializeData(): StoredData {
  const existing = getStoredData();
  if (existing.users.length > 0) {
    if (typeof window !== "undefined" && !localStorage.getItem(STORAGE_KEY)) {
      saveStoredData(existing);
    }
    return existing;
  }

  const data: StoredData = {
    ...defaultData,
    users: [],
    events: [],
    circles: [],
    registrations: [],
    savedEvents: [],
    notifications: [],
    activities: [],
    messages: [],
    currentUser: null,
  };
  saveStoredData(data);
  return data;
}

export function getCurrentUser(): User | null {
  const data = getStoredData();
  return data.currentUser;
}

export function setCurrentUser(user: User | null): void {
  const data = getStoredData();
  data.currentUser = user;
  saveStoredData(data);
}

export function clearCurrentUser(): void {
  const data = getStoredData();
  data.currentUser = null;
  saveStoredData(data);
}

export function getUserById(id: string): User | undefined {
  return getStoredData().users.find((u) => u.id === id);
}

export function getEventById(id: string): Event | undefined {
  return getStoredData().events.find((e) => e.id === id);
}

export function getCircleById(id: string): Circle | undefined {
  return getStoredData().circles.find((c) => c.id === id);
}

export function getEventsByUser(userId: string): Event[] {
  const data = getStoredData();
  return data.events.filter((e) => e.attendees.includes(userId));
}

export function getCirclesByUser(userId: string): Circle[] {
  const data = getStoredData();
  return data.circles.filter((c) => c.members.some((m) => m.id === userId));
}

export function getNotificationsByUser(userId: string): Notification[] {
  return getStoredData().notifications.filter((n) => n.userId === userId);
}

export function addNotification(notification: Omit<Notification, "id" | "createdAt">): void {
  const data = getStoredData();
  const newNotification: Notification = {
    ...notification,
    id: `notif-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  data.notifications.push(newNotification);
  saveStoredData(data);
}

export function addActivity(activity: Omit<Activity, "id" | "createdAt">): void {
  const data = getStoredData();
  const newActivity: Activity = {
    ...activity,
    id: `activity-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  data.activities.push(newActivity);
  saveStoredData(data);
}

export function joinCircle(userId: string, circleId: string): boolean {
  const data = getStoredData();
  const circle = data.circles.find((c) => c.id === circleId);
  const user = data.users.find((u) => u.id === userId);

  if (!circle || !user) return false;
  if (circle.members.some((m) => m.id === userId)) return false;
  if (circle.members.length >= circle.maxMembers) return false;

  circle.members.push(user);
  if (!user.joinedCircles.includes(circleId)) {
    user.joinedCircles.push(circleId);
  }
  if (data.currentUser?.id === userId) {
    data.currentUser = user;
  }

  addActivity({
    userId,
    type: "joined_circle",
    targetId: circleId,
    targetType: "circle",
    metadata: { circleName: circle.name },
  });

  saveStoredData(data);
  return true;
}

export function leaveCircle(userId: string, circleId: string): boolean {
  const data = getStoredData();
  const circle = data.circles.find((c) => c.id === circleId);
  const user = data.users.find((u) => u.id === userId);

  if (!circle || !user) return false;

  circle.members = circle.members.filter((m) => m.id !== userId);
  user.joinedCircles = user.joinedCircles.filter((id) => id !== circleId);
  if (data.currentUser?.id === userId) {
    data.currentUser = user;
  }

  addActivity({
    userId,
    type: "left_circle",
    targetId: circleId,
    targetType: "circle",
    metadata: { circleName: circle.name },
  });

  saveStoredData(data);
  return true;
}

export function registerForEvent(userId: string, eventId: string): boolean {
  const data = getStoredData();
  const event = data.events.find((e) => e.id === eventId);
  const user = data.users.find((u) => u.id === userId);

  if (!event || !user) return false;
  if (event.attendees.includes(userId)) return false;

  event.attendees.push(userId);
  event.attendeeCount += 1;
  if (!user.attendedEvents.includes(eventId)) {
    user.attendedEvents.push(eventId);
  }
  if (data.currentUser?.id === userId) {
    data.currentUser = user;
  }

  const registration: Registration = {
    id: `reg-${Date.now()}`,
    userId,
    eventId,
    circleId: null,
    status: "registered",
    createdAt: new Date().toISOString(),
  };
  data.registrations.push(registration);

  addActivity({
    userId,
    type: "joined_event",
    targetId: eventId,
    targetType: "event",
    metadata: { eventTitle: event.title },
  });

  saveStoredData(data);
  return true;
}

export function saveEvent(userId: string, eventId: string): boolean {
  const data = getStoredData();
  const user = data.users.find((u) => u.id === userId);

  if (!user) return false;
  if (user.savedEvents.includes(eventId)) return false;

  user.savedEvents.push(eventId);
  if (data.currentUser?.id === userId) {
    data.currentUser = user;
  }

  addActivity({
    userId,
    type: "saved_event",
    targetId: eventId,
    targetType: "event",
    metadata: {},
  });

  saveStoredData(data);
  return true;
}

export function unsaveEvent(userId: string, eventId: string): boolean {
  const data = getStoredData();
  const user = data.users.find((u) => u.id === userId);

  if (!user) return false;
  user.savedEvents = user.savedEvents.filter((id) => id !== eventId);
  if (data.currentUser?.id === userId) {
    data.currentUser = user;
  }

  saveStoredData(data);
  return true;
}

export function createCircle(
  creatorId: string,
  name: string,
  description: string,
  interests: string[],
  maxMembers: number,
  eventId: string | null,
  isPrivate: boolean
): Circle | null {
  const data = getStoredData();
  const user = data.users.find((u) => u.id === creatorId);

  if (!user) return null;

  const newCircle: Circle = {
    id: `circle-${Date.now()}`,
    name,
    description,
    interests,
    members: [user],
    maxMembers,
    eventId,
    creatorId,
    createdAt: new Date().toISOString(),
    isPrivate,
  };

  data.circles.push(newCircle);
  user.createdCircles.push(newCircle.id);
  user.joinedCircles.push(newCircle.id);
  if (data.currentUser?.id === creatorId) {
    data.currentUser = user;
  }

  addActivity({
    userId: creatorId,
    type: "created_circle",
    targetId: newCircle.id,
    targetType: "circle",
    metadata: { circleName: name },
  });

  saveStoredData(data);
  return newCircle;
}

export function addMessage(circleId: string, senderId: string, content: string): Message | null {
  const data = getStoredData();
  const circle = data.circles.find((c) => c.id === circleId);

  if (!circle) return null;

  const message: Message = {
    id: `msg-${Date.now()}`,
    circleId,
    senderId,
    content,
    createdAt: new Date().toISOString(),
  };

  data.messages.push(message);
  saveStoredData(data);
  return message;
}

export function getMessagesByCircle(circleId: string): Message[] {
  return getStoredData().messages.filter((m) => m.circleId === circleId).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export function markNotificationRead(notificationId: string): void {
  const data = getStoredData();
  const notification = data.notifications.find((n) => n.id === notificationId);
  if (notification) {
    notification.read = true;
    saveStoredData(data);
  }
}

const CONNECTIONS_KEY = "st-circle-connections";
const PERSON_MESSAGES_KEY = "st-circle-person-messages";

export function getConnectionRequests(): ConnectionRequest[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(CONNECTIONS_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveConnectionRequests(requests: ConnectionRequest[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CONNECTIONS_KEY, JSON.stringify(requests));
  } catch {
    // Storage may be unavailable in privacy modes.
  }
}

export function sendConnectionRequest(fromUserId: string, toUserId: string): ConnectionRequest | null {
  const requests = getConnectionRequests();
  const existing = requests.find(
    (request) =>
      (request.fromUserId === fromUserId && request.toUserId === toUserId) ||
      (request.fromUserId === toUserId && request.toUserId === fromUserId)
  );
  if (existing) return existing;

  const request: ConnectionRequest = {
    id: `connection-${Date.now()}-${fromUserId}-${toUserId}`,
    fromUserId,
    toUserId,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  requests.push(request);
  saveConnectionRequests(requests);
  return request;
}

export function acceptConnectionRequest(connectionId: string): boolean {
  const requests = getConnectionRequests();
  const request = requests.find((item) => item.id === connectionId);
  if (!request || request.status === "accepted") return false;
  request.status = "accepted";
  saveConnectionRequests(requests);
  return true;
}

export function getConnectionRequest(fromUserId: string, toUserId: string): ConnectionRequest | undefined {
  return getConnectionRequests().find(
    (request) =>
      (request.fromUserId === fromUserId && request.toUserId === toUserId) ||
      (request.fromUserId === toUserId && request.toUserId === fromUserId)
  );
}

export function getPersonMessages(connectionId: string): PersonMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(PERSON_MESSAGES_KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((message: PersonMessage) => message.connectionId === connectionId)
      .sort((a: PersonMessage, b: PersonMessage) => a.createdAt.localeCompare(b.createdAt));
  } catch {
    return [];
  }
}

export function addPersonMessage(
  connectionId: string,
  senderId: string,
  content: string
): PersonMessage | null {
  if (!content.trim()) return null;
  if (typeof window === "undefined") return null;
  try {
    const parsed = JSON.parse(localStorage.getItem(PERSON_MESSAGES_KEY) || "[]");
    const messages: PersonMessage[] = Array.isArray(parsed) ? parsed : [];
    const message: PersonMessage = {
      id: `person-message-${Date.now()}`,
      connectionId,
      senderId,
      content: content.trim(),
      createdAt: new Date().toISOString(),
    };
    messages.push(message);
    localStorage.setItem(PERSON_MESSAGES_KEY, JSON.stringify(messages));
    return message;
  } catch {
    return null;
  }
}
