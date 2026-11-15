# EventFlow - Frontend Web Application

[![React](https://img.shields.io/badge/React-v19.3.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-v6.0.2-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-v8.3.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v3.4.19-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![React Router](https://img.shields.io/badge/React_Router-v7.18.4-CA4245?style=for-the-badge&logo=react-router&logoColor=white)](https://reactrouter.com/)

EventFlow Frontend is a modern, responsive Single Page Application (SPA) designed for university-wide club governance, event discovery, digital ticketing, payment simulation, and optical attendance check-in. Built with **React 19**, **TypeScript**, **Vite**, and **Tailwind CSS**, it features a **"Cool Tech"** aesthetic with seamless Dark/Light theme switching and role-based access portals.

---

## 📌 Table of Contents

- [Key Features](#-key-features)
- [Role-Based Portals](#-role-based-portals)
- [Interactive Workflows](#-interactive-workflows)
- [Tech Stack & Dependencies](#-tech-stack--dependencies)
- [Project Architecture & Directory Tree](#-project-architecture--directory-tree)
- [Routing Matrix](#-routing-matrix)
- [Prerequisites](#-prerequisites)
- [Getting Started & Installation](#-getting-started--installation)
- [Environment Variables](#-environment-variables)
- [Available Scripts](#-available-scripts)
- [Component Highlights](#-component-highlights)
- [Authors & License](#-authors--license)

---

## 🚀 Key Features

- **"Cool Tech" Design System:** High-contrast, sleek interface with a fully integrated Dark/Light mode theme system and local storage persistence.
- **Single Page Application (SPA) Performance:** Powered by Vite HMR (Hot Module Replacement) and React Router DOM v7 for instant navigation.
- **End-to-End Type Safety:** Strict TypeScript interfaces for API models, payloads, and component props.
- **Interactive bKash Payment Simulation:** High-fidelity 3-step checkout gateway (Mobile Number $\rightarrow$ OTP $\rightarrow$ PIN) for paid event registrations.
- **Digital Ticket Pass & ISO/IEC 18004 QR Generation:** Generates scannable, high-resolution digital passes with automatic HTML5 Canvas PNG download.
- **Optical Attendance Check-In:** Dedicated `/check-in` page and modal scanner for camera-based and manual ticket verification.

---

## 👥 Role-Based Portals

The application provides a unified interface that adapts dynamically to the authenticated persona:

### 1. Student / Member Portal (`/`)
- **Campus Events Discovery:** Filter events by category (`All Events` vs. `Free Events`), search by event name or club, and view registration deadlines.
- **Event Detail & Registration:** Rich modal and dedicated page view (`/events/:eventId`) showing description, banner, tags, venue, and fee.
- **University Clubs Directory:** Browse all registered clubs, moderator information, and club-specific published events.
- **Personalized Profile:** Edit student profile, department, graduation year, hobbies, and interest tags.
- **My Registrations & Tickets:** Track registered events, download digital tickets, and review attendance status (`PRESENT` vs. `PENDING`).

### 2. Club Moderator / Admin Portal (`/admin`)
- **Club Overview:** Displays the administrator's assigned club, description, and branding.
- **Event Management:** Create events under the assigned club with Cloudinary banner upload; update details while in `DRAFT` status.
- **Live Attendance Scanner:** Scan attendee QR codes or enter ticket IDs to immediately record presence in the database.
- **Attendee Tracking:** View all registered participants and their attendance check-in timestamps.

### 3. Super Admin Portal (`/super-admin`)
- **Club Governance:** Create university clubs with moderator assignment, logo uploads, and automated email dispatch; edit or delete clubs with cascade cleanup.
- **Event Approval Pipeline:** Review submitted club events and transition status (`DRAFT` $\rightarrow$ `PUBLISHED` / `CANCELLED` / `COMPLETED`).
- **User Audits:** View full university student enrollment records and club moderator assignments.

---

## 🔄 Interactive Workflows

### 1. Event Registration & Mock bKash Payment
```
[ Click "Register" ] ──► [ api.eventRegister ]
                               │
            ┌──────────────────┴──────────────────┐
            ▼                                     ▼
      [ Fee > 0 BDT ]                       [ Free Event ]
            │                                     │
   (Open bKash Modal)                             │
   1. Enter Mobile Number                         │
   2. Enter OTP Code                              │
   3. Enter Wallet PIN                            │
            │                                     │
   [ api.verifyPayment ]                          │
            │                                     │
            └──────────────────┬──────────────────┘
                               ▼
               [ Auto-generate Scannable Ticket ]
               [ Automatic PNG Ticket Download ]
```

### 2. Optical QR Check-In Workflow
```
[ Attendee Shows Digital Ticket QR ] ──► [ Camera / Scanner Reads URL ]
                                                    │
                                                    ▼
                             [ Navigates to /check-in?ticketId=...&eventId=... ]
                                                    │
                                                    ▼
                                          [ api.markAttendance ]
                                                    │
                         ┌──────────────────────────┴──────────────────────────┐
                         ▼                                                     ▼
              [ Verified: First Time ]                               [ Already Marked ]
             Status: PRESENT (Recorded)                           Notification Displayed
```

---

## 🛠 Tech Stack & Dependencies

| Category | Package | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **UI Library** | React | `^19.3.0` | Declarative component rendering & hooks |
| **Language** | TypeScript | `~6.0.2` | Static type definitions and compile safety |
| **Build Tool** | Vite | `^8.3.0` | High-performance dev server and Rollup bundler |
| **Routing** | React Router DOM | `^7.18.4` | Declarative client-side navigation |
| **Styling** | Tailwind CSS | `^3.4.19` | Utility-first responsive styling and dark mode |
| **Icons** | Lucide React | `^1.52.0` | Scalable SVG icons |
| **QR Code Engine** | qrcode | `^1.5.4` | ISO/IEC 18004 2D matrix barcode rendering |
| **CSS Preprocessing**| PostCSS & Autoprefixer| `^8.5.29` / `^10.6.1`| Browser prefix automation |

---

## 📂 Project Architecture & Directory Tree

```text
Frontend/
├── public/                     # Static assets
├── src/
│   ├── assets/                 # Brand illustrations & SVG logos
│   ├── components/             # Reusable UI component modules
│   │   ├── attendance/         # Attendance scanner & camera check-in modal
│   │   │   └── AttendanceCheckInModal.tsx
│   │   ├── common/             # Atomic design elements
│   │   │   ├── Badge.tsx
│   │   │   ├── LoadingSpinner.tsx
│   │   │   ├── Modal.tsx
│   │   │   └── QRCodeView.tsx
│   │   ├── events/             # Event presentation components
│   │   │   ├── EventDetailsModal.tsx
│   │   │   └── SimplifiedEventCard.tsx
│   │   ├── payment/            # Mock payment checkout simulation
│   │   │   └── BkashPaymentModal.tsx
│   │   └── ticket/             # Scannable pass view & HTML5 canvas exporter
│   │       └── EventTicketModal.tsx
│   ├── context/                # Global React context providers
│   │   ├── AuthContext.tsx     # Session authentication, login/logout, RBAC
│   │   └── ThemeContext.tsx    # Light/Dark mode state with localStorage sync
│   ├── pages/                  # Page-level view routes
│   │   ├── AdminDashboard.tsx      # Club Moderator dashboard view
│   │   ├── AttendanceCheckInPage.tsx# Zero-click optical QR check-in page
│   │   ├── EventDetailsPage.tsx    # Standalone public event details & checkout
│   │   ├── StudentAuthPortal.tsx   # Student discovery, profile, and registration
│   │   └── SuperAdminPortal.tsx    # Super Admin university governance panel
│   ├── services/               # HTTP client & API communication
│   │   └── api.ts              # Centralized typed fetch service with credentials
│   ├── types/                  # TypeScript contract interfaces & types
│   │   └── index.ts
│   ├── utils/                  # Helper utilities
│   │   └── qrCode.ts           # Matrix barcode generation & canvas drawing
│   ├── App.tsx                 # Root router mappings & navigation shell
│   ├── index.css               # Global Tailwind directives & theme variables
│   └── main.tsx                # React DOM root bootstrapping
├── .env.example                # Environment variable template
├── .gitignore                  # Git ignore rules for node_modules, build & logs
├── index.html                  # HTML5 entrypoint with Google Fonts
├── package.json                # Project dependencies and build scripts
├── postcss.config.js           # PostCSS configuration
├── tailwind.config.js          # Tailwind theme colors, fonts, and dark mode
├── tsconfig.json               # TypeScript compiler options
├── vite.config.ts              # Vite configuration
└── README.md                   # This documentation file
```

---

## 🗺 Routing Matrix

| Route Path | Component | Access Level | Description |
| :--- | :--- | :--- | :--- |
| `/` | `StudentAuthPortal.tsx` | Public / Student | Main student portal (Catalog, Clubs, Profile, Tickets) |
| `/events/:eventId` | `EventDetailsPage.tsx` | Public / Student | Full-page event overview and registration trigger |
| `/check-in` | `AttendanceCheckInPage.tsx`| Admin / Scanner | Instant optical attendance check-in via ticket URL |
| `/admin` | `AdminDashboard.tsx` | Moderator (`ADMIN`)| Club event creation, updates, and attendee scanner |
| `/super-admin` | `SuperAdminPortal.tsx` | Super Admin | Club approvals, event publishing, and user directory |
| `/*` | *Redirect to `/`* | Any | Fallback wildcard redirect |

---

## 📋 Prerequisites

Make sure you have installed:
- [Node.js](https://nodejs.org/) (Version `>= 18.0.0`)
- [npm](https://www.npmjs.com/) (Version `>= 9.0.0`)
- The [EventFlow Backend Service](https://github.com/your-username/eventflow-backend) running on `http://localhost:3000`

---

## ⚙️ Getting Started & Installation

### 1. Clone the repository
```bash
git clone https://github.com/your-username/eventflow-frontend.git
cd eventflow-frontend
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Copy `.env.example` to create your local `.env`:
```bash
cp .env.example .env
```
Ensure `VITE_API_BASE_URL` points to your backend instance:
```env
VITE_API_BASE_URL="http://localhost:3000"
```

### 4. Start the development server
```bash
npm run dev
```
Open your browser and navigate to:
👉 **`http://localhost:5173`**

---

## 📜 Available Scripts

In the project directory, you can run:

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Vite local development server with HMR at `http://localhost:5173` |
| `npm run build` | Compiles TypeScript and builds production bundles into `/dist` |
| `npm run preview`| Locally serves the production build from `/dist` to test before deployment |

---

## 🧩 Component Highlights

- **`BkashPaymentModal` (`components/payment/BkashPaymentModal.tsx`):**
  Faithfully recreates the authentic bKash checkout experience with dynamic validation, countdown timers, and simulated transaction verification.
- **`EventTicketModal` (`components/ticket/EventTicketModal.tsx`):**
  Renders an airline/event boarding-pass style digital ticket with a real-time generated QR code and one-click canvas PNG image export.
- **`AttendanceCheckInPage` (`pages/AttendanceCheckInPage.tsx`):**
  Designed to be opened automatically when a camera scans a ticket QR code. Immediately parses query parameters (`ticketId`, `eventId`) and records presence without manual input.
- **`SimplifiedEventCard` (`components/events/SimplifiedEventCard.tsx`):**
  Clean, uncluttered event cards displaying date, club, fee badge, and title, which expand to full details upon clicking.

---

## 👥 Authors & License

- **Developer:** Md. Ali Haidar
- **Project:** EventFlow - University Club & Event Management Web Application
- **License:** ISC
