# st.CIRCLE

A polished student event and community discovery prototype for exploring Hyderabad campus events, finding compatible people, creating circles and connecting before an event.

## Experience

- Animated five-second st.CIRCLE opening sequence
- Featured, trending and upcoming student events
- Search and category-based event discovery
- Detailed event pages with venues, schedules, attendees and related events
- Solo Mode with deterministic compatibility matching
- Connection requests, acceptance and private messaging
- Community circles with local poster artwork
- Circle creation, joining and local member-count updates
- Responsive desktop, tablet and mobile layouts

## Core Features

### Event Discovery

Browse twelve Hyderabad student events across technology, music, culture, hackathons, networking, photography, sports, entertainment, workshops and business.

### Solo Mode

Discover students based on:

- Shared interests
- Preferred event categories
- Planned event attendance
- Social preferences

### Circles

Join existing circles, view members and associated events, or create a new circle with an event, interests and member limit.

### Connections and Chat

Send a connection request from Solo Mode. Once accepted, open a private chat window and exchange messages.

## Tech Stack

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Framer Motion
- Lucide React
- LocalStorage for prototype persistence
- Original local SVG poster artwork

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production Build

```bash
npm run build
npm run start
```

## Persistence

The prototype stores event saves, circle membership, circle creation, connection requests and private messages in browser `localStorage`.

## Project Structure

```text
src/app                 Application routes
src/components          Shared layout, sections and UI components
src/data                Realistic demo event, user and circle data
src/lib                 LocalStorage utilities
src/types               Shared TypeScript interfaces
public/posters          Original local SVG event and community artwork
```
