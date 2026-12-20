export interface User {
  id: string;
  name: string;
  avatar: string;
  initials: string;
  bio: string;
  interests: string[];
  skills: string[];
  university: string;
  course: string;
  city: string;
  year: string;
  isSolo: boolean;
  eventId: string | null;
  joinedCircles: string[];
  attendedEvents: string[];
  savedEvents: string[];
  createdCircles: string[];
  createdAt: string;
  preferredCategories?: string[];
  plannedEvents?: string[];
  socialPreference?: "small_group" | "mixed" | "new_people";
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  venue?: string;
  city: string;
  image: string;
  attendeeCount: number;
  tags: string[];
  category: string;
  price: number;
  isFree: boolean;
  organizer: string;
  status?: "Upcoming" | "Trending" | "Featured";
  schedule: string[];
  rules: string[];
  circles: string[];
  attendees: string[];
  createdAt: string;
}

export interface Circle {
  id: string;
  name: string;
  description: string;
  interests: string[];
  members: User[];
  maxMembers: number;
  eventId: string | null;
  creatorId: string;
  createdAt: string;
  isPrivate: boolean;
}

export interface Registration {
  id: string;
  userId: string;
  eventId: string;
  circleId: string | null;
  status: "registered" | "attended" | "cancelled";
  createdAt: string;
}

export interface SavedEvent {
  id: string;
  userId: string;
  eventId: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "circle_invite" | "event_reminder";
  read: boolean;
  createdAt: string;
  actionUrl: string | null;
}

export interface Activity {
  id: string;
  userId: string;
  type: "joined_event" | "joined_circle" | "created_circle" | "saved_event" | "left_circle";
  targetId: string;
  targetType: "event" | "circle";
  metadata: Record<string, any>;
  createdAt: string;
}

export interface Message {
  id: string;
  circleId: string;
  senderId: string;
  content: string;
  createdAt: string;
}

export interface ConnectionRequest {
  id: string;
  fromUserId: string;
  toUserId: string;
  status: "pending" | "accepted";
  createdAt: string;
}

export interface PersonMessage {
  id: string;
  connectionId: string;
  senderId: string;
  content: string;
  createdAt: string;
}

export interface StoredData {
  users: User[];
  events: Event[];
  circles: Circle[];
  registrations: Registration[];
  savedEvents: SavedEvent[];
  notifications: Notification[];
  activities: Activity[];
  messages: Message[];
  currentUser: User | null;
}
