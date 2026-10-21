# Taskly: React frontend for the Task Manager API

A responsive task management dashboard built with React, Tailwind CSS and Lucide icons.
It talks to the Spring Boot REST API (register, login with JWT, tasks CRUD).

## What you get
- **Dashboard:** task totals, a completion ring, overdue tasks, upcoming deadlines (next 7 days) and open tasks by priority
- **All tasks, In progress, Completed:** task cards with status badge, priority, due date, edit and delete
- **Search, filters and sorting:** search by title or description; filter by status, priority and due date; sort by newest, oldest, due date, priority or title
- **Create / edit modal:** validation, character counters, quick due dates; a bottom sheet on phones
- **Sign in and register** with field-level errors from the server
- **Settings:** light, dark or system theme, session info, sign out
- Loading skeletons, error states with retry, empty states, toasts, delete confirmation
- Responsive from 360px phones to wide desktops; keyboard accessible (focus trap in dialogs, visible focus, skip link, reduced motion respected)

## Run it

Needs Node 20.19+ (or 22.12+).

```bash
npm install
npm run dev
```

Open http://localhost:5173. Start your Spring Boot app first (default http://localhost:8080).

In development, Vite forwards every `/api/...` request to Spring Boot, so **you do not need to add CORS
configuration**. To point at a different backend address:

```bash
VITE_PROXY_TARGET=http://localhost:9090 npm run dev
```

(or copy `.env.example` to `.env` and edit it).

## Build for production

```bash
npm run build      # output in dist/
```

Serve `dist/` from any static host. The API must be reachable at the same origin under `/api`
(for example behind a reverse proxy). If the API lives on a different origin, set `VITE_API_BASE_URL`
before building **and** enable CORS in Spring Boot for that origin.

## How it talks to the API

| Screen action | Request |
|---|---|
| Register | `POST /api/auth/register` then `POST /api/auth/login` |
| Sign in | `POST /api/auth/login` -> `{ accessToken }` |
| Load tasks | `GET /api/tasks` |
| Create | `POST /api/tasks` |
| Edit / mark done / reopen | `PUT /api/tasks/{id}` |
| Delete | `DELETE /api/tasks/{id}` |

Every `/api/tasks` request sends `Authorization: Bearer <token>`. If the server answers 401 (token missing,
invalid or expired), the app clears the token and returns to the sign-in page. The app also signs out by itself
when the token's `exp` time passes.

Errors from Spring (`ProblemDetail` JSON: `detail`, and `errors` per field) are shown next to the matching form field.

## Priority, due date and "In progress": read this

Your current API stores a task as `{ id, title, description, completed }`. The UI also needs a priority, a due date and an
"In progress" status, which the API has no place to save yet. So, by default:

- title, description and **done / not done** are saved on the server
- **priority, due date and In progress** are saved **in this browser** (localStorage, per user)

That means those three values do not follow a user to another browser or device, and clearing site data removes
them. The Settings page tells the user this.

When you add the fields to the backend, switch the frontend over with one setting:

1. The API should accept and return `status` (`TODO` | `IN_PROGRESS` | `DONE`), `priority` (`LOW` | `MEDIUM` | `HIGH`)
   and `dueDate` (`yyyy-MM-dd`, or `null`) on `POST /api/tasks`, `PUT /api/tasks/{id}` and in every task it returns.
2. Set `VITE_API_EXTENDED_TASKS=true` (in `.env`) and rebuild.

All of this lives in `src/api/tasks.js`, so no component changes.

## Project layout

```
src/
  api/          client.js (fetch + JWT + errors), auth.js, tasks.js (maps API <-> UI), extras.js (browser storage)
  context/      Auth, Theme, Toast, Tasks (data + actions), TaskEditor (create/edit modal, delete confirm)
  components/
    ui/         Button, IconButton, Badge, Modal, ConfirmDialog, Form controls, Feedback (skeleton/empty/error)
    layout/     AppShell, Sidebar, Topbar
    tasks/      TaskCard, TaskForm, TaskToolbar, badges
    dashboard/  Overview, CompletionCard, DeadlineList, PriorityBreakdown
    auth/       AuthLayout, PasswordInput
    routing/    RequireAuth, PublicOnly
  lib/          dates, task logic (stats, filter, sort), constants, jwt helpers
  pages/        Dashboard, Tasks (all / in progress / completed), Settings, Login, Register, NotFound
  index.css     design tokens (light + dark) and Tailwind setup
```

Colours, fonts and shadows are defined once as tokens in `src/index.css`. Components use names like `bg-surface`,
`text-ink` and `border-line`, so dark mode only swaps the token values.

## Good to know
- **Token storage:** the JWT is kept in `localStorage`, which is simple and fine for a learning project. A script injected
  into the page (XSS) could read it. For a production app, consider an HttpOnly cookie instead.
- **Filtering and sorting happen in the browser.** That is fine for a few hundred tasks. When you add server-side
  pagination, move `filterTasks` and `sortTasks` (`src/lib/tasks.js`) to query parameters.
