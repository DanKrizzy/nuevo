# Urugo — Rwanda Real Estate Platform

Urugo (Kinyarwanda for *home / homestead*) is a full-stack property marketplace built for Rwanda. It combines a premium editorial frontend with a working Express + Sequelize + MySQL backend, JWT auth, role-based dashboards, property verification, WhatsApp/inquiry flows, and a preliminary KUBAKA buildability guide.

> **Honesty first:** all seeded listings are clearly labelled **Demo listing** and use licensed stock photography. No government verification is claimed or implied. The KUBAKA guidance is preliminary and links to the official platform. Testimonials only appear when approved, real submissions exist.

---

## 1. Architecture

```
nuevo/
├── frontend/                 # React 18 + Vite + Tailwind
│   └── src/
│       ├── assets/           # local image references / brand art
│       ├── components/       # design system + domain components
│       ├── context/          # Auth, Favorites, Toast
│       ├── hooks/            # scroll, counters, data
│       ├── layouts/          # MainLayout, DashboardLayout
│       ├── pages/            # public pages + dashboards
│       └── services/         # axios client + API modules
├── backend/                  # Express + Sequelize + MySQL
│   ├── config/               # env + Sequelize connection
│   ├── controllers/          # request handlers
│   ├── middleware/           # auth, roles, uploads, validation, errors
│   ├── models/               # 16 Sequelize models + associations
│   ├── routes/               # versioned REST routes
│   ├── seed/                 # development seed data
│   ├── services/             # email, notifications, KUBAKA, verification
│   ├── uploads/              # public images + private documents
│   └── server.js
├── docker-compose.yml        # optional MySQL 8 for local dev
└── README.md
```

**Data flow:** React → Axios (`/api`) → Express controllers → Sequelize → MySQL. Uploads land in `uploads/images` (public) and `uploads/documents` (private, streamed only to authorised users). Documents are never exposed on public endpoints.

---

## 2. Database schema

| Table | Purpose | Key relations |
|---|---|---|
| `users` | Roles: buyer, owner, agent, admin; agent approval status | listings, favorites, notifications |
| `locations` | Kigali districts + secondary cities | properties |
| `property_categories` | House, villa, apartment, land, commercial, new development | properties |
| `properties` | Listing data, RWF price, coords, verification/publication status, demo flag | owner, agent, location, category |
| `property_images` | Gallery, cover flag, order | property |
| `amenities` / `property_amenities` | Many-to-many amenities | properties |
| `property_documents` | Private title/ownership/agent docs, never public | property, uploader, verification request |
| `favorites` | Unique user↔property saves | user, property |
| `inquiries` | Property, contact, investment, WhatsApp intents | property, user, agent |
| `viewing_appointments` | Scheduled viewings with status workflow | property, user, agent |
| `verification_requests` | Pending → verified / rejected / additional docs | property, submitter, reviewer |
| `notifications` | In-app notifications | user |
| `saved_searches` | Stored search filters | user |
| `testimonials` | Only admin-approved entries are public | user |
| `site_settings` | Editable public platform copy | — |

Sequelize associations live in `backend/models/index.js`.

---

## 3. Quick start

### Requirements
- Node 18+
- MySQL 8 (or run `docker compose up -d db`)

### Backend
```bash
cd backend
cp .env.example .env       # edit DB credentials + JWT secret
npm install
npm run db:create          # prints CREATE DATABASE statement (or create manually)
npm run seed               # destructive in dev: syncs schema + demo data
npm run dev                # http://localhost:5000
```

Manual database creation:
```sql
CREATE DATABASE urugo CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Frontend
```bash
cd frontend
cp .env.example .env       # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev                # http://localhost:5173
```

### Demo accounts (after seeding)
| Role | Email | Password |
|-------|------------------|----------------|
| Admin | `admin@urugo.rw` | `Password123!` |
| Agent | `agent@urugo.rw` | `Password123!` |
| Owner | `owner@urugo.rw` | `Password123!` |
| Buyer | `buyer@urugo.rw` | `Password123!` |

Change these immediately outside local development.

---

## 4. Environment variables

Backend (`backend/.env.example`): database credentials, `JWT_SECRET`, `CLIENT_URL`, `PUBLIC_API_URL`, upload limits, optional SMTP, optional platform WhatsApp number.

Frontend (`frontend/.env.example`): `VITE_API_URL`, `VITE_WHATSAPP_NUMBER`, `VITE_SITE_URL` (used to build property links inside WhatsApp messages).

---

## 5. Features implemented

- Responsive editorial homepage with parallax hero, Lenis smooth scrolling, scroll progress, reveal/clip animations, animated counters, and reduced-motion support.
- Search (location, category, buy/rent, price), filters (beds, baths, size), sorting, pagination, grid/list view, and Leaflet map view.
- Property details: gallery lightbox, specs, amenities, map, agent card, contact form, viewing scheduling, save, WhatsApp deep link containing property name + URL, similar listings.
- JWT auth with role guards and agent-approval workflow.
- Buyer dashboard: saved properties, viewing requests, saved searches, settings.
- Agent/owner dashboard: create/edit/archive listings, image + document uploads, inquiries, viewings, listing performance.
- Admin dashboard: users & agents, property publication, verification review with private document downloads, testimonials, site settings.
- Verification workflow: pending / verified / rejected / additional documents, with notification + email hooks.
- KUBAKA preliminary assessment endpoint + guide page (clearly non-official).
- Invest-from-abroad page with process, legal checklist, remote viewing, and inquiry form.
- Contact/inquiry forms, email notifications (if SMTP configured), rate limiting, Helmet, upload validation.

---

## 6. Image sources & disclaimers

- Demo photography: [Unsplash](https://unsplash.com/license) and [Pexels](https://www.pexels.com/license/) (free licences; credited here). Destination imagery includes Wikimedia Commons (CC) for Kigali. These images are illustrative and **are not photographs of real listings**.
- `isDemo` is stored on seeded properties and shown as a **Demo listing** badge in the UI.
- Verification statuses on demo records illustrate the workflow only. Urugo does not issue official title verification or building permits.
- KUBAKA and RHA links: [kubaka.gov.rw](https://kubaka.gov.rw/) and [rha.gov.rw](https://www.rha.gov.rw/).
- Configure a real WhatsApp number and domain before production. Default placeholder numbers must not be used to represent real agents.

---

## 7. Build stages

1. Architecture, schema, scaffolding, design tokens
2. Homepage, navigation, layouts, scroll system
3. Listings, search/filters/map, property details
4. Auth + buyer dashboard
5. Agent dashboards + property submission/uploads
6. Verification workflow + KUBAKA guide
7. Invest from abroad + messaging
8. Admin dashboard, seed data, build & verification

## 8. Production notes

- Set `NODE_ENV=production`, strong unique `JWT_SECRET`, restricted CORS, HTTPS, and rotated seed credentials.
- Documents are intentionally not statically served. Back up and encrypt `uploads/documents`.
- Add database migrations before production schema changes (seed uses `sync({ force: true })` in dev only).
- Wire SMTP for real email delivery; without it messages are logged.
