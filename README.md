# FoodBridge

**Reduce Food Waste. Feed a Better Tomorrow.**

FoodBridge is a mobile-first, responsive community surplus food redistribution platform connecting **Donors** (restaurants, bakeries, hostels, corporate kitchens, and individuals) with **Receivers** (NGOs, shelters) and **Volunteers** for safe, timely food rescue.

> **Note:** This repository is currently a functional **Phase 1 frontend prototype** using `localStorage` for demonstration. See [docs/supabase-plan.md](docs/supabase-plan.md) for the Phase 2 Supabase backend schema and integration plan.

---

## Key Features

- **3-Role Experience:** Switch seamlessly between **Donor**, **Receiver (NGO)**, and **Volunteer** demo accounts in the Profile screen.
- **Home & Discovery:** Greeting, prominent **Donate Food** CTA, category quick-chips, nearby donations, community impact stats, and a 3-step workflow guide.
- **Explore & Interactive Map:** Search by food/donor/area, filter by distance and category, sort by nearest/expiring soon/newest, and toggle between **List** and **OpenStreetMap (Leaflet)** views.
- **FSSAI-Aligned Donate Form:** Structured `datetime-local` preparation & pickup deadlines, automatic expiry handling, dietary/allergen tags, photo upload, and a mandatory 3-point FSSAI food safety checklist.
- **End-to-End Handover Workflow:**
  - Receivers claim donations with **Self-Pickup** or **Request Volunteer**.
  - Generates a **4-digit Handover PIN** for verified collection.
  - One-tap `tel:` calling and free OpenStreetMap **Get Directions** links.
  - Status tracking: `Available` → `Requested` → `Accepted` / `Volunteer Assigned` → `Collected` → `Completed`.
- **Mobile-First & PC Compatible:** Fixed bottom navigation on mobile (ready for **Capacitor Android**) and a responsive top-nav multi-column layout on desktop.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite
- **Styling:** Tailwind CSS v4, Lucide React icons
- **Routing:** React Router v7
- **Maps:** OpenStreetMap + Leaflet
- **Persistence (Prototype):** Browser `localStorage`

---

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

---

## Roadmap

1. **Phase 1 (Complete):** Mobile-first + PC responsive UI, FSSAI safety checklist, dietary tags, auto-expiry, volunteer queue, handover PIN, and Supabase schema design.
2. **Phase 2 (Planned):** Supabase integration (PostgreSQL, Auth, Storage, Realtime), atomic claim locking, and real-time geolocation.
3. **Phase 3 (Planned):** NGO/donor verification and push notifications.
4. **Phase 4 (Planned):** Capacitor Android build and local neighborhood pilot.
