# School Brain 🧠 — Frontend Web Application

**AI-Assisted, Offline-First School Management Platform — Next.js 16 Frontend**

[![Next.js](https://img.shields.io/badge/Next.js-16.3-000000?logo=nextdotjs)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss)](https://tailwindcss.com)

Related repositories: [Main Project](https://github.com/bonsaabilu/school-brain) · [Backend API](https://github.com/bonsaabilu/school-brain-backend)

---

## Table of Contents

1. [Architecture & Responsibilities](#architecture--responsibilities)
2. [Project Structure](#project-structure)
3. [Application Routes & Role Access](#application-routes--role-access)
4. [Authentication & Session Verification](#authentication--session-verification)
5. [API Communication](#api-communication)
6. [Components, Hooks & Services](#components-hooks--services)
7. [Environment Variables](#environment-variables)
8. [Local Development & Production Build](#local-development--production-build)
9. [Vercel Deployment](#vercel-deployment)
10. [Screenshots](#screenshots)
11. [Security Considerations](#security-considerations)

---

## Architecture & Responsibilities

The frontend is a **Next.js 16 (App Router)** TypeScript application styled with **Tailwind CSS v4**. It provides role-tailored interfaces for administrators, teachers, students, and parents while delegating all data persistence, authorization, and AI risk scoring to the NestJS backend.

---

## Project Structure

```text
school-brain-frontend/
├── app/
│   ├── (auth)/              # /login, /register, /change-password
│   ├── (dashboard)/         # /dashboard, /superadmin, /users, /students, /teachers,
│   │                        # /parents, /classes, /subjects, /enrollments, /attendance,
│   │                        # /grades, /reports, /settings
│   ├── 403/                 # Forbidden access page
│   ├── student-dashboard/   # Student portal
│   ├── teacher-dashboard/   # Teacher portal
│   ├── layout.tsx           # Root layout mounting AuthProvider & ToastProvider
│   └── page.tsx             # Landing page
├── components/
│   ├── auth/                # LoginForm, RoleGuard, etc.
│   ├── layout/              # Header, DashboardShell
│   ├── students/            # Student portal & roster components
│   ├── superadmin/          # Super Admin sidebar, header, user table
│   └── teachers/            # Teacher portal & gradebook/attendance managers
├── hooks/                   # useAuth, useStudents, useTeachers, useClasses, useGrades, etc.
├── lib/                     # api.ts (fetchApi wrapper), permissions.ts, utils.ts
├── providers/               # AuthProvider.tsx
├── services/                # Typed domain API service modules
├── types/                   # Auth & domain TypeScript interfaces
└── middleware.ts            # Edge route protection & role routing
```

---

## Application Routes & Role Access

| Route Pattern | Authorized Roles | Protection Layer |
| :--- | :--- | :--- |
| `/superadmin/*` | `SUPER_ADMIN` | `middleware.ts` + `app/(dashboard)/superadmin/layout.tsx` (`RoleGuard`) |
| `/dashboard/*`, `/users/*`, `/teachers/*`, `/classes/*`, `/subjects/*`, `/enrollments/*` | `SUPER_ADMIN`, `ADMIN` | `middleware.ts` + `app/(dashboard)/layout.tsx` (`RoleGuard`) |
| `/reports/*` | `SUPER_ADMIN`, `ADMIN`, `TEACHER` | `middleware.ts` + `RoleGuard` |
| `/parents/*` | `SUPER_ADMIN`, `ADMIN`, `PARENT` | `middleware.ts` + `RoleGuard` |
| `/teacher-dashboard/*` | `TEACHER`, `ADMIN`, `SUPER_ADMIN` | `middleware.ts` + `RoleGuard` |
| `/student-dashboard/*` | `STUDENT`, `ADMIN`, `SUPER_ADMIN` | `middleware.ts` + `RoleGuard` |
| `/students/*`, `/attendance/*`, `/grades/*`, `/settings/*`, `/change-password` | Authenticated users | `middleware.ts` + `RoleGuard` (backend enforces record-level scope) |
| `/login`, `/register` | Public | — |
| `/403` | Public | Forbidden error page |

---

## Authentication & Session Verification

1. **Sign-In (`LoginForm.tsx`)**: Submits credentials to `POST /auth/login`. On success, stores `accessToken` in `localStorage` and sets the `accessToken` cookie, then redirects by role (`SUPER_ADMIN` → `/superadmin`, `TEACHER` → `/teacher-dashboard`, `STUDENT` → `/student-dashboard`, `PARENT` → `/parents`, `ADMIN` → `/dashboard`).
2. **Edge Middleware (`middleware.ts`)**: Inspects the `accessToken` cookie on protected routes, checks JWT structure, expiration (`exp`), and role claims, and redirects unauthenticated/expired requests to `/login` or unauthorized roles to `/403`.
3. **Session Hydration (`AuthProvider.tsx`)**: On mount, calls `GET /auth/me` with the stored Bearer token to verify the session cryptographically with the backend and load current `user` metadata and `permissions`. If verification fails, all stored tokens and cookies are cleared.
4. **Client Guard (`RoleGuard.tsx`)**: Blocks rendering protected dashboard UI while `isLoading` is true, redirecting unauthenticated users to `/login` and unauthorized roles to `/403`.
5. **Logout**: Calls `POST /auth/logout` (revoking the JWT `jti` on the backend), clears `localStorage` and the `accessToken` cookie, and redirects to `/login`.

---

## API Communication

`lib/api.ts` exposes `fetchApi` and the `api` helper (`get`, `post`, `put`, `patch`, `delete`):

- Base URL is read from `process.env.NEXT_PUBLIC_API_URL` (fallback: `http://localhost:5000`).
- Automatically attaches `Authorization: Bearer <accessToken>` when present.
- Automatically clears local session state and redirects to `/login` on `401 Unauthorized` responses (except `/auth/login`).

---

## Environment Variables

| Variable | Example | Description |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | `https://school-brain-backend.onrender.com` | Base URL of the NestJS backend API |

- Local development: set in `.env.local` (e.g. `http://localhost:5000`).
- Production: configured in `.env.production` and Vercel Environment Variables.

---

## Local Development & Production Build

```bash
# Install dependencies
npm install

# Start development server (http://localhost:3000)
npm run dev

# Type-check TypeScript
npx tsc --noEmit

# Run ESLint
npm run lint

# Build for production
npm run build

# Start production server
npm run start
```

---

## Vercel Deployment

- **Live URL**: `https://school-brain-frontend-chi.vercel.app/`
- Connect `bonsaabilu/school-brain-frontend` (`main` branch) to Vercel.
- Set `NEXT_PUBLIC_API_URL` in **Vercel → Project Settings → Environment Variables** to your deployed Render backend URL.

---

## Screenshots

> *Screenshots will be added here once captured from the production deployment.*

| Login Portal | Super Admin Dashboard |
| :--- | :--- |
| *(Placeholder)* | *(Placeholder)* |

---

## Security Considerations

- **Defense in Depth**: `middleware.ts` and `RoleGuard.tsx` provide UX-level route protection only; every API endpoint independently enforces JWT signature validation, `isActive` status, role/permission checks, and record-level ownership on the backend.
- **No Privileged Secrets**: Never place `JWT_SECRET`, `DATABASE_URL`, or Supabase `service_role` keys in `NEXT_PUBLIC_*` variables.
- **Token Transport**: Tokens are currently stored in `localStorage` and a JS-accessible cookie; migrating to `HttpOnly; Secure` cookies is planned to further harden against XSS.
