# CampusPulse — Campus Event Management System

A modern, responsive React web application for discovering, bookmarking, filtering, and registering for campus events — with live countdown timers, an Organizer Dashboard, and full `localStorage` persistence.

## Features

- **Modern Responsive UI/UX** — Consistent indigo/violet design system with category-specific color badges & icons, smooth hover transitions, subtle layered shadows, sticky responsive navigation bar with mobile menu, toast notifications, and confirmation dialogs.
- **Event Bookmarking (Saved Events)** — Bookmark or unbookmark any event from cards, the Home spotlight, or Event Details. Duplicates are prevented, counts update live in the navbar, and bookmarks persist across page refreshes via `localStorage`.
- **Live Countdown Timers** — Real-time countdown displaying days, hours, minutes, and seconds for upcoming events using each event's actual date and start time. Handles events happening today, switches away from upcoming automatically once an event starts, ignores past events, handles invalid dates gracefully, and cleans up intervals on unmount.
- **Advanced Event Filtering & Sorting** — Combine search (title, description, venue, organizer), category filter, timing filter (`All`, `Upcoming`, `Past / Started`), bookmarked toggle (`Saved Events`), and sorting (`Nearest Upcoming`, `Latest Date`, `Alphabetical A–Z`) with URL query sync, live result counts, and one-click `Clear Filters`.
- **Event Details & Seat Tracking** — Full event view with category banner, live countdown, dynamic registered/available seat counts, capacity progress bar, bookmark toggle, and disabled registration state when full or closed.
- **Student Registration with Validation** — Client-side validation for name, email, roll number, department, and year of study; duplicate prevention by email or roll number per event; capacity & lifecycle enforcement; instant confirmation receipt saved to `localStorage`. Also supports selecting any event directly on `/register`.
- **My Registrations** — Displays all saved registrations with search, expandable receipt details, event links, cancellation with confirmation modal, and a clean empty state.
- **Organizer Dashboard** — Live KPI cards (Total Events, Upcoming Events, Total Registrations, Seat Utilization), event-wise registration summary table with progress bars and delete controls, and a fully validated Create New Event form that persists new events to `localStorage`.

## Tech Stack

- **React 19** + **React Router 7**
- **Vite 6**
- **Lucide React** icons
- **CSS3** (custom design system, responsive breakpoints)
- **Browser LocalStorage** (no backend required)

## Getting Started

```bash
npm install
npm run dev
```

Open the local URL displayed in the terminal (default: `http://localhost:5173`).

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |

## Project Structure

```text
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── components/
    │   ├── BookmarkButton.jsx     # Reusable bookmark toggle button/icon
    │   ├── CategoryBadge.jsx      # Category pill with icon & theme color
    │   ├── ConfirmDialog.jsx      # Accessible confirmation modal
    │   ├── CountdownTimer.jsx     # Live 1s countdown with interval cleanup
    │   ├── EmptyState.jsx         # Reusable empty/error state component
    │   ├── EventCard.jsx          # Event card with banner, countdown & seats
    │   ├── EventList.jsx          # Responsive grid with empty state handling
    │   ├── Footer.jsx             # Platform footer
    │   ├── Navbar.jsx             # Sticky navbar with active states & mobile menu
    │   ├── RegistrationForm.jsx   # Validated registration form & receipt
    │   └── ToastContainer.jsx     # Non-intrusive toast notifications
    ├── context/
    │   └── AppDataContext.jsx     # Shared reactive state + cross-tab sync
    ├── data/
    │   └── events.js              # Seed events & initial registrations
    ├── pages/
    │   ├── BrowseEvents.jsx       # Search, advanced filters, sort & saved view
    │   ├── EventDetails.jsx       # Event info, countdown, seats & bookmark
    │   ├── Home.jsx               # Hero spotlight, categories & upcoming grid
    │   ├── MyRegistrations.jsx    # Saved tickets, search, details & cancel
    │   ├── NotFound.jsx           # 404 fallback page
    │   ├── OrganizerDashboard.jsx # KPIs, summary table & event creator
    │   └── Register.jsx           # Event registration wrapper & selector
    ├── services/
    │   └── storage.js             # Resilient LocalStorage persistence layer
    ├── utils/
    │   ├── categoryConfig.js      # Category colors, gradients & icons
    │   └── dateUtils.js           # Date parsing, status checks & comparators
    ├── App.jsx
    ├── main.jsx
    └── index.css
```

## Storage Keys

All application data persists in the browser under:

- `campus_events_data` — Events list (seeded on first load)
- `campus_registrations_data` — Student registrations
- `campus_bookmarks_data` — Bookmarked event IDs (deduplicated)
