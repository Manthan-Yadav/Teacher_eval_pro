# Teacher Eval Pro — Teacher Performance Report System

A full-stack teacher performance evaluation system for educational
institutions. Administrators configure weighted scoring criteria and assign
evaluators; evaluators score teachers on a 1–5 scale with comments; and every
submission is locked, calculated, and turned into a performance report with
category breakdowns, charts, ratings, and automatic recommendations.

**Version 1 scope:** the evaluation workflow — submitting evaluations is the
core feature and the evaluator is the primary user. The administrator area
covers criteria, evaluation assignment, teachers, departments, and user roles;
HR/staff accounts share the admin view of evaluations and teachers.

---

## 1. Overview

- **Evaluators** get a dashboard of assigned teachers, pending/completed
  evaluations, deadlines, and overdue items. They open a scoring form, save
  drafts, and submit — after which the evaluation is locked.
- **Teachers** see their current score and rating, performance trend across
  sessions, category strengths, areas for improvement, and their full reports.
- **Administrators** configure evaluation criteria and weightage, assign
  evaluators to teachers for an academic session, manage users and
  departments, and monitor completion from a single admin area.

## 2. Features

- Email + password authentication (hashed with Scrypt), protected routes, and
  role-based authorization enforced on both frontend and backend
- Four roles: `admin`, `evaluator`, `teacher`, `staff`
- Weighted evaluation model: 6 criteria (Teaching Quality 20%, Subject
  Knowledge 20%, Communication 15%, Classroom Management 15%, Student
  Engagement 15%, Professionalism 15%) scored 1–5
- Draft saving and submission locking with live score preview
- Performance calculation: category percentage, weighted score, total,
  percentage, and rating bands (Excellent ≥90, Very Good ≥80, Good ≥70,
  Satisfactory ≥60, Needs Improvement <60)
- Performance reports: summary, category breakdown table, bar + radar charts,
  evaluator comments, and auto-generated recommendations for categories
  scoring below 60%
- Admin: criteria CRUD with weight validation, evaluation assignment
  (teacher + evaluator + session + deadline), teacher directory with search
  and department filters, department management, and user role assignment
- Notifications for assigned and submitted evaluations (navbar dropdown +
  full page)
- Modern, responsive UI with a role-aware sidebar, mobile drawer, toasts,
  confirmation dialogs, loading/empty states, and charts (Recharts)

## 3. Technology stack

This project runs on the Freebuff Web platform, so the backend is **Convex**
(a real, serverless database + functions backend) instead of a separate
Express/PostgreSQL server:

| Area | Technology |
| --- | --- |
| Frontend | React 19, Vite, TypeScript, Tailwind CSS v4, shadcn/ui, Lucide icons |
| State / data | Convex reactive queries + mutations (no Redux needed) |
| Backend & database | Convex (tables, indexes, validation, mutations) |
| Auth | Convex Auth — Password provider (Scrypt hashing), role-based access |
| Charts | Recharts |
| Animations | Framer Motion (used sparingly) |
| Package manager | Bun |

## 4. Folder structure

```text
src/
├── convex/                 # Backend: schema, auth, queries & mutations
│   ├── schema.ts           # Tables: users, teachers, departments, sessions,
│   │                       #   criteria, evaluations, responses, notifications
│   ├── auth.ts             # Auth providers (Password + email OTP)
│   ├── lib/performance.ts  # Weighted scoring, ratings, recommendations
│   ├── lib/helpers.ts      # Role checks, shared errors
│   ├── users.ts            # currentUser, profile, listEvaluators, listAll, setRole
│   ├── teachers.ts         # Teacher list/get queries
│   ├── criteria.ts         # Criteria CRUD (admin)
│   ├── departments.ts      # Department list + admin CRUD
│   ├── evaluations.ts      # Draft save, submit+lock, assign, list, get
│   ├── dashboard.ts        # Role-specific dashboard aggregations
│   ├── notifications.ts    # List, unread count, mark read
│   └── seed.ts             # Idempotent demo-data seeder
├── pages/
│   ├── Landing.tsx         # Public landing page
│   ├── Auth.tsx            # Sign in / create account
│   └── app/                # Authenticated experience
│       ├── AppShell.tsx    # Sidebar + topbar + role-aware nav
│       ├── DashboardPage.tsx / EvaluatorDashboard / TeacherDashboard / AdminDashboard
│       ├── EvaluationPage.tsx  # Scoring form + locked report
│       ├── EvaluationsPage.tsx # List + admin assignment dialog
│       ├── CriteriaPage.tsx / TeachersPage.tsx
│       ├── DepartmentsPage.tsx / UsersPage.tsx (role assignment)
│       ├── NotificationsPage.tsx / ProfilePage.tsx
└── components/
    ├── ui/                 # shadcn/ui primitives
    └── app/                # StatCard, ScoreScale, RatingBadge, EvaluationSummary…
```

## 5. Setup

### Prerequisites

- Node.js 20+ / Bun
- A Convex account and deployment URL (this project's `VITE_CONVEX_URL` and
  `CONVEX_DEPLOYMENT` are managed by the Freebuff platform — don't edit `.env`
  files; use the Keys/API keys UI).

### Install & run

```bash
bun install
bun convex dev --once   # push schema + functions and generate types
bun convex run seed:seed # seed demo data (idempotent, safe to re-run)
bun run dev             # start Vite
```

### Seeding

`bun convex run seed:seed` creates 3 departments, 2 academic sessions, 6
scoring criteria, 9 users, 5 teacher profiles, 8 evaluations (submitted and
pending), and notifications. It is idempotent — running it again is a no-op.

## 6. Demo accounts

All passwords are `Password123!`.

| Role | Email |
| --- | --- |
| Administrator | `admin@tprs.edu` |
| Evaluator | `evaluator1@tprs.edu` (has pending + completed) |
| Evaluator | `evaluator2@tprs.edu` |
| Teacher | `teacher1@tprs.edu` (has 2 completed evaluations) |
| Teacher | `teacher2@tprs.edu` / `teacher3@tprs.edu` / `teacher4@tprs.edu` / `teacher5@tprs.edu` |
| Staff / HR | `staff@tprs.edu` |

New accounts registered from the auth page start without a role and are shown
an "awaiting administrator setup" screen until an admin assigns one.

## 7. API reference

Convex functions live in `src/convex` and are called from the frontend via
`api.*`. The main surface:

| Function | Type | Description |
| --- | --- | --- |
| `users:currentUser` | query | Current signed-in user |
| `users:updateProfile` | mutation | Update own name / phone |
| `users:listEvaluators` | query | Evaluator users (admin/staff) |
| `users:listAll` | query | All users with roles (admin) |
| `users:setRole` | mutation | Assign a user's role (admin) |
| `teachers:list` | query | Searchable teacher directory |
| `teachers:get` / `teachers:getMy` | query | Teacher detail / own profile |
| `departments:list` | query | Departments |
| `academicSessions:list` | query | Sessions, active first |
| `departments:create/update/remove` | mutation | Department management (admin) |
| `criteria:listActive` / `listAll` | query | Scoring criteria |
| `criteria:create/update/remove` | mutation | Criteria CRUD (admin) |
| `evaluations:listMine` | query | Evaluations by role |
| `evaluations:get` | query | Full evaluation with responses + joins |
| `evaluations:saveDraft` | mutation | Save/update a draft (evaluator) |
| `evaluations:submit` | mutation | Validate, calculate, lock, notify |
| `evaluations:assign` | mutation | Assign evaluator → teacher (admin) |
| `evaluations:remove` | mutation | Delete evaluation + responses (admin) |
| `dashboard:evaluatorDashboard` | query | Evaluator stats + assigned teachers |
| `dashboard:teacherDashboard` | query | Teacher score, trend, strengths |
| `dashboard:adminDashboard` | query | Institution-level stats |
| `notifications:listMine` / `unreadCount` / `markAllRead` / `markRead` | query / mutation | Notifications |

### Performance calculation

For each criterion: `categoryPercent = score / maximumScore × 100` and
`weightedScore = categoryPercent × weightage / 100`. The total score is the
sum of weighted scores (normalized to a 100% scale). Rating bands are defined
in `src/convex/lib/performance.ts` (and mirrored client-side for live
previews in `src/lib/performance.ts`).

## 8. Security

- Passwords are hashed with Scrypt (Convex Auth Password provider); no plain
  text or hashes are exposed to the client
- Every query/mutation authenticates the caller and checks role permissions
  server-side (`src/convex/lib/helpers.ts`)
- Evaluations are only editable by the assigned evaluator and only while in
  `draft` status; submission locks the record
- Inputs are validated with Convex validators and explicit business checks
- CORS / session handling is managed by Convex Auth

## 9. Production deployment

1. Push functions to your production deployment:
   `bun convex deploy`
2. Seed once: `bun convex run seed:seed`
3. Build and host the frontend: `bun run build` and serve `dist` on any
   static host, with `VITE_CONVEX_URL` set to the production deployment URL.

## 10. Project conventions

- Use `useAuth()` from `@/hooks/use-auth` for all user data; never read auth
  state manually
- Protect routes with `RequireAuth` (sends to `/auth?returnTo=…`)
- Use shadcn/ui primitives from `@/components/ui`, toasts via `sonner`,
  icons from `lucide-react`
- Import convex utilities with the `@/convex/…` alias; never hand-edit
  `src/convex/_generated/*`
