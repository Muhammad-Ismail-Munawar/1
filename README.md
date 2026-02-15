# Pocket Waiter

Pocket Waiter is a **mobile-first web app project** aimed at exploring a “digital waiter in your pocket” experience for restaurants—where guests can interact with a simple interface from their phone, and staff can fulfill requests faster and with fewer back-and-forth trips.

This repository is currently structured as a modern frontend project (Vite + Tailwind CSS), making it a strong base for building a polished restaurant workflow UI.

---

## Project goal (what it’s trying to solve)

In busy restaurants, a lot of friction comes from small-but-frequent moments:
- Guests need something simple (water, napkins, the check), but can’t get attention quickly
- Staff lose time to repeated table check-ins
- The “status” of a table’s needs lives only in people’s heads

Pocket Waiter is designed to reduce that friction by turning requests into clear, trackable actions through a lightweight UI.

---

## What this repo contains (high level)

This codebase is organized like a typical Vite app:

- A `src/` folder for the app’s UI and logic
- Vite build configuration
- Tailwind CSS + PostCSS configuration for styling
- Standard frontend project metadata (`package.json`, lockfile, etc.)

---

## Intended user experience (product flow)

This README describes the *intended* flow Pocket Waiter is built to support (and what you can extend it into):

### Guest (customer) flow
- Open the web app (often via a QR code at the table)
- Identify table/session (table number, code, or simple selection)
- Make quick requests (e.g., “Water”, “Napkins”, “Ready to order”, “Check please”)
- See request status (sent → seen → in progress → completed)

### Staff flow
- View incoming table requests in one place
- Update request status as it’s handled
- Prioritize urgent or long-wait items
- Mark items completed to close the loop

---

## Tech stack

- **JavaScript** frontend project
- **Vite** for build/dev workflow
- **Tailwind CSS** for styling
- **PostCSS** for CSS processing

This combination is a good fit for fast UI iteration and clean, consistent styling—especially for mobile-first layouts.

---

## Repository structure (mental map)

- `src/`  
  Main application source (UI components, state, and app logic live here)

- `index.html`  
  Vite entry HTML

- `vite.config.js`  
  Build configuration

- `tailwind.config.js` + `postcss.config.js`  
  Styling pipeline configuration

- `package.json` + lockfile  
  Project dependencies and scripts metadata

---

## Current status

Pocket Waiter is best understood as a **frontend-focused prototype / foundation**:
- Strong base for building UI and flows
- Ideal for demonstrating product thinking (UX, states, flows, responsiveness)
- Ready to be extended with backend services (auth, sessions, database, real-time updates)

---

## Practical next steps (roadmap ideas)

High-impact improvements that would make this feel “production-grade”:

1. **Table sessions**
   - Table code/QR entry
   - Session timeout and rejoin behavior

2. **Request types + prioritization**
   - Configurable request buttons per restaurant
   - SLA timers (e.g., highlight requests waiting > X minutes)

3. **Staff dashboard**
   - Sort/filter by status, table, urgency
   - Simple “assign to me” workflow

4. **Persistence**
   - Store requests in a database so they survive refreshes
   - Add an audit trail (who handled what, when)

5. **Real-time updates**
   - Guests see status updates immediately
   - Staff see new requests without refresh

6. **Polish**
   - Offline-safe UX (graceful handling of bad Wi‑Fi)
   - Accessibility + touch-friendly controls
   - Add screenshots/GIF demo to README

---

## License

No license file is currently included.
