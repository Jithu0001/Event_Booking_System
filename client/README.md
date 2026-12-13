# Admit — Event Ticket Booking frontend

React + Vite + Tailwind client for the Event Booking API in the repository root (`../src`).
Customers browse events and book tickets; administrators manage events.

## Run it

Prerequisites: Node 20+, and the backend running (it needs MongoDB **as a replica set**, because
booking uses transactions).

```bash
# 1. Backend (repo root)
cp .env.example .env        # set MONGODB_URI, JWT_SECRET; add ADMIN_NAME / ADMIN_EMAIL / ADMIN_PASSWORD
npm install
npm run dev                 # http://localhost:5000

# 2. Create the first admin account (one-off; skipped if an admin already exists)
node -e "require('dotenv').config(); require('./src/seed/adminSeeder').seedAdmin()"

# 3. Frontend
cd client
cp .env.example .env
npm install
npm run dev                 # http://localhost:5173
```

Registration always creates a customer. Administrators come from the seeder only.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with `/api` proxied to the backend |
| `npm run build` | Production build into `dist/` |
| `npm test` | Unit, component, routing and contract tests |

## Configuration (`.env`)

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | API base URL. `/api` by default |
| `VITE_DEV_PROXY_TARGET` | Where the dev server forwards `/api` (default `http://localhost:5000`) |
| `VITE_CURRENCY`, `VITE_LOCALE` | Price formatting only (default `INR`, `en-IN`) |

The backend does not enable CORS. In development the Vite proxy avoids the problem. In production,
serve the app and API from one origin (reverse proxy `/api`), or add CORS to the backend.

## Structure

```
src/
  api/          axios client (JWT header, 401 handling) and one file per resource
  context/      AuthContext (session), ToastContext
  hooks/        useAsync, useDisclosure, useDocumentTitle
  utils/        format, events (status, filter, sort, paginate), errors, session
  components/   ui/ (buttons, fields, modal, states), layout/, events/, bookings/, auth/, brand/
  pages/        user/ and admin/ screens, auth pages
tests/contract/ runs frontend payloads through the backend's Joi validators
```

## Backend endpoints used

| Method and path | Used for | Access |
| --- | --- | --- |
| `POST /api/auth/register` | Sign up | public |
| `POST /api/auth/login` | Sign in (returns `user` and `token`) | public |
| `GET /api/events` | Discovery, admin lists and charts | any signed-in user |
| `GET /api/events/:id` | Event details, edit form | any signed-in user |
| `POST /api/events` | Create event | admin |
| `PATCH /api/events/:id` | Edit event | admin |
| `DELETE /api/events/:id` | Delete event | admin |
| `POST /api/bookings` | Book tickets | any signed-in user |
| `GET /api/bookings/my-bookings` | Dashboard, My bookings | own bookings |
| `GET /api/bookings/:id` | Booking details | own booking |

## Known limitations (backend)

- **No cancellation endpoint.** Cancelling is not offered in the UI. Cancelled bookings (status `cancelled`) would display correctly if something else sets that status.
- **No way for an admin to list bookings, users or revenue.** The admin Bookings page shows sales per event from seat counts. The overview and analytics use seat counts only.
- **Events have no category or image field.** Category filtering and uploads are not offered. Cover artwork is generated from the event code.
- **`GET /api/events` has no filtering or pagination.** Search, filters, sorting and paging run in the browser.
- **No CORS** on the API (see above).
- **Duplicate email on register returns a generic 500** (`Email already registered` is not mapped in `errorHandler`). The form suggests signing in instead.
- **Updating an event with total seats below available seats** is rejected by a plain `Error` that surfaces as a 500. The form checks this before sending.
- Editing seat counts does not adjust for tickets already sold; the form shows the sold count as a guide.
- Prices have no currency in the data model, so the currency is a display setting.
