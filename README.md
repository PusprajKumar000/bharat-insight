# Bharat-Insight — AI-Driven Data Platform for India

> A production-grade analytics platform for Indian government data. Explore 100,000+ records across 28 states, 5 departments with real-time AI insights powered by Google Gemini.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss)
![License](https://img.shields.io/badge/License-MIT-green)

---

## Features

| Feature | Description |
|---------|-------------|
| **100K-Row Virtualized Grid** | TanStack Table + TanStack Virtual for smooth scrolling through 100,000+ records with sorting, filtering, column resizing, and row selection |
| **AI-Powered Insights** | Streaming chat powered by Google Gemini 1.5 Flash with contextual awareness of filtered data |
| **Multi-Tenant Architecture** | Switch between 5 government ministries — each with its own accent color, logo, and data scope |
| **Role-Based Access Control** | Admin and Viewer roles with granular permission gating on CRUD actions |
| **Command Palette (⌘K)** | Fuzzy-searchable command palette with navigation, department switching, role switching, quick filters, and keyboard shortcuts |
| **Real-time Filters** | Multi-select dropdowns, fuzzy search (Fuse.js), and interactive filter chips |
| **Dark Theme** | Fully dark-themed UI with zinc/slate palette and accent color theming |
| **Responsive Design** | Mobile-first landing page; tablet/desktop dashboard with mobile overlay sidebar and full-screen AI panel |
| **Skeleton Loading** | Custom shimmer animation skeletons matching exact content dimensions for zero CLS |
| **Toast Notifications** | react-hot-toast for all user actions: exports, role changes, dept switches, filter operations |
| **Error Boundary** | Graceful error handling with retry capability wrapping all dashboard routes |
| **Page Transitions** | Smooth Framer Motion animations between dashboard routes |

---

## Tech Stack

| Category | Technology |
|----------|-----------|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS v4 + PostCSS |
| Animation | Framer Motion |
| State Management | Zustand (4 stores: auth, tenant, grid, UI) |
| Data Grid | TanStack Table v8 + TanStack Virtual v3 |
| Data Fetching | TanStack React Query v5 |
| AI | Google Gemini 1.5 Flash (streaming) |
| Auth | Supabase Auth (email/password + Google OAuth) |
| Search | cmdk (command palette) + Fuse.js (fuzzy search) |
| Charts | Recharts |
| Icons | Lucide React |
| Toasts | react-hot-toast |

---

## Project Structure

```
bharat-insight/
├── public/
│   ├── data/dataset.json          # 100K rows, ~19MB
│   └── favicon.svg
├── src/
│   ├── app/
│   │   ├── layout.tsx             # Root layout (font, providers)
│   │   ├── page.tsx               # Landing page
│   │   ├── providers.tsx          # QueryClient + Toaster
│   │   ├── globals.css            # Tailwind v4 + custom animations
│   │   ├── not-found.tsx          # 404 page
│   │   ├── login/page.tsx         # Login with Supabase + demo mode
│   │   ├── signup/page.tsx        # Registration
│   │   ├── dashboard/
│   │   │   ├── layout.tsx         # Auth guard, sidebar, topbar, AI panel
│   │   │   ├── page.tsx           # Overview (cards + charts)
│   │   │   ├── explorer/page.tsx  # Data grid with virtualization
│   │   │   ├── insights/page.tsx  # Full-page AI chat
│   │   │   └── settings/page.tsx  # Role toggle, preferences
│   │   └── api/ai/chat/route.ts   # Gemini streaming endpoint
│   ├── components/
│   │   ├── ui/                    # Reusable: Button, Input, Modal, Skeleton, etc.
│   │   ├── landing/               # Navbar, Hero, Stats, BentoGrid, etc.
│   │   └── dashboard/             # Sidebar, TopBar, Charts, VirtualTable, etc.
│   ├── hooks/                     # useDataset, useGemini, useScrollReveal
│   ├── lib/                       # constants, supabase, gemini, utils
│   ├── stores/                    # Zustand stores (auth, tenant, grid, UI)
│   └── types/                     # TypeScript interfaces
├── scripts/generateData.js        # Dataset generator
├── next.config.ts
├── tsconfig.json
├── postcss.config.mjs
└── package.json
```

---

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Google Gemini API key
- Supabase project (optional — demo login works without it)

### Installation

```bash
# Clone
git clone https://github.com/your-username/bharat-insight.git
cd bharat-insight

# Install dependencies
npm install

# Set environment variables
cp .env.local.example .env.local
# Edit .env.local with your keys:
#   NEXT_PUBLIC_SUPABASE_URL=your_url
#   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
#   GEMINI_API_KEY=your_key

# Generate the 100K-row dataset
node scripts/generateData.js

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Admin Access & Authentication

### User Roles

- **Viewer**: Default role for all new sign-ups. Read-only access to data; cannot add, edit, or delete records.
- **Admin**: Full access to all CRUD operations and data management settings.

### How to Access Admin Mode

1. **Sign up** at `/signup` (creates a new Viewer account, stored in localStorage)
2. Navigate to **Settings** (gear icon in dashboard sidebar)
3. Under "Profile & Role", click the **Admin** button
4. A password prompt will appear
5. Enter the admin password: **`Admin@123`**
6. Click **Verify** (or press Enter)
7. Role changes to **Admin** ✓

### Switching Back to Viewer

Simply click the **Admin** button in Settings again — you'll be switched back to Viewer mode instantly.

### Authentication Details

- **Sign-up**: Email + password (both required). All new accounts get `viewer` role and are stored in browser localStorage under the key `bharat_registered_users`
- **Login**: Checks localStorage first for registered users, then falls back to Supabase for Google OAuth users
- **Password Reset**: Available at `/forgot-password` for Viewer accounts only (localStorage-based)
- **Admin Password**: Set to `Admin@123` — used to unlock Admin mode from the Settings page

### Technical Notes

- Passwords are stored **unencrypted in localStorage** (demo project, not production-ready)
- Admin password is hardcoded constant in `src/app/dashboard/settings/page.tsx`
- No server-side authentication required — all auth happens client-side
- For production, implement proper hashing, secure storage, and backend authentication

---

## Architecture Decisions

### Data Handling Approach

The 100K-row dataset is pre-generated as a static JSON file (`public/data/dataset.json`, ~19MB). TanStack React Query fetches it once with `staleTime: Infinity` and caches it in memory. All filtering, sorting, and searching happens client-side for instant responsiveness. This avoids the need for a backend database while demonstrating real-world data volumes.

### Virtualization Strategy

TanStack Virtual renders only the visible rows (~25-30) plus a 10-row overscan buffer, regardless of total dataset size. Combined with TanStack Table for column management, sorting state, and row selection, this achieves 60fps scrolling through 100K rows. Each row is absolutely positioned using `translateY` for optimal paint performance.

### Multi-Tenancy Logic

Five government ministries are defined as tenant configurations with unique accent colors, icons, and department scopes. Switching tenants:
1. Updates the Zustand tenant store
2. Sets a CSS custom property (`--accent-color`) on `<html>`
3. Filters all data views by the tenant's department
4. Updates the page title and AI context

This simulates real-world SaaS multi-tenancy without separate databases.

### AI Prompt Design

The Gemini integration uses a structured system prompt that injects:
- Current department context and record count
- Top 5 performing states with values
- Year range and total/average values
- 30 sample records for pattern recognition
- Active filters

Responses stream via `ReadableStream` for real-time display. The AI is instructed to respond with Indian financial formatting (₹, lakhs/crores) and actionable insights.

### Role-Based Access Control

Two roles (Admin, Viewer) are toggled via Zustand state:
- **Admin**: Can add, edit, delete records; access data management settings; see action columns in the grid
- **Viewer**: Read-only access; data management section is disabled with a tooltip
- The role is switchable via Settings page or Command Palette for demo purposes

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `node scripts/generateData.js` | Regenerate 100K dataset |

---

## License

MIT
