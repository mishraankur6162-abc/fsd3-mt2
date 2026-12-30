# Campus Lost & Found Portal (`fsd3-mt2`)

A full-stack MERN application for reporting, browsing, searching, editing, and tracking lost and found items on campus.

## Live Demo

- **Frontend:** https://campus-lost-found-portal-lq9q.onrender.com
- **Backend API:** https://campus-lost-found-api-flj7.onrender.com

## Features

- **Live Dashboard (`/`)**: Real-time statistics (`totalReports`, `lostItems`, `foundItems`, `openReports`, `returnedItems`) computed directly from MongoDB. `Claimed` items are tracked separately so they never inflate `returnedItems`.
- **Report Item (`/report`)**: Reusable validated form (`ItemForm.jsx`) supporting Lost/Found report type dropdown, category dropdown, calendar date picker, email validation, leading-zero preservation for roll numbers, and duplicate-submit protection. Every new report starts as `Open` (enforced server-side).
- **Browse Items (`/items`)**: Lists all reports newest first with combinable literal substring name search, report type filter, category filter, and Clear Filters. Distinguishes an empty database from zero matching search results. Responsive table on desktop and cards on mobile.
- **Item Details (`/items/:id`)**: Shows every report field and record timestamps. Supports inline editing via `ItemForm.jsx`, status updates (`Open`, `Claimed`, `Returned`), and confirmed deletion with an accessible modal dialog.
- **Shared Navigation & Footer**: Consistent navbar with mobile drawer and shared footer reading student metadata from a single central config file (`frontend/src/config/siteConfig.js`).

## Folder Structure

```text
fsd3-mt2/
  .gitignore
  README.md
  render.yaml
  frontend/
    public/
      _redirects
    src/
      components/
        Navbar.jsx
        Footer.jsx
        ItemForm.jsx
        ItemList.jsx
        StatusBadge.jsx
      config/
        siteConfig.js
      pages/
        Dashboard.jsx
        ReportItem.jsx
        BrowseItems.jsx
        ItemDetails.jsx
      services/
        item.service.js
        dashboard.service.js
      utils/
        constants.js
        date.js
      App.jsx
      main.jsx
      index.css
    index.html
    .env.example
    package.json
    vite.config.js
  backend/
    config/
      db.js
    models/
      Item.js
    controllers/
      item.controller.js
      dashboard.controller.js
    routes/
      item.routes.js
      dashboard.routes.js
    .env.example
    .gitignore
    package.json
    server.js
```

## Prerequisites

- Node.js 18+ and npm
- MongoDB (local instance or MongoDB Atlas cluster)

## Local Setup

1. **Configure Backend**
   ```bash
   cd backend
   cp .env.example .env
   npm install
   ```
   Update `backend/.env` with your local or Atlas `MONGO_URI`.

2. **Configure Frontend**
   ```bash
   cd frontend
   cp .env.example .env
   npm install
   ```
   Ensure `frontend/.env` points `VITE_API_URL` to your running backend URL including `/api`.

3. **Run Locally**
   - Terminal 1 (backend): `cd backend && npm run dev` (or `npm start`)
   - Terminal 2 (frontend): `cd frontend && npm run dev`
   - Open `http://localhost:5173`

4. **Production Frontend Build**
   ```bash
   cd frontend
   npm run build
   ```
   Output is written to `frontend/dist`.

## Environment Variables

### `backend/.env.example`
| Variable | Default / Example | Description |
| --- | --- | --- |
| `PORT` | `5000` | HTTP port (automatically provided by Render in production) |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/CampusLostFoundDB` | MongoDB connection string (connects to DB `CampusLostFoundDB`, collection `items`) |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS frontend origin (supports comma-separated origins) |

### `frontend/.env.example`
| Variable | Default / Example | Description |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:5000/api` | Base URL for backend API requests (must include `/api`) |

> Update the footer name and roll number in one place: `frontend/src/config/siteConfig.js`.

## API Endpoints

Base path: `/api`

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/items` | Create a new report (`status` is forced to `Open`). Returns `201`. |
| `GET` | `/api/items` | List reports newest first. Optional combinable query params: `search`, `reportType`, `category`. `search` matches `itemName` as a case-insensitive literal substring. |
| `GET` | `/api/items/:id` | Retrieve a single complete report. Returns `400` for malformed IDs, `404` if missing. |
| `PUT` | `/api/items/:id` | Update report details or status only. Validates provided fields, rejects unknown fields, preserves omitted fields. |
| `DELETE` | `/api/items/:id` | Delete a report and return JSON confirmation. |
| `GET` | `/api/dashboard` | Returns `{ totalReports, lostItems, foundItems, openReports, returnedItems }`. |
| `GET` | `/api/health` | Health check endpoint returning `{ status: "ok" }`. |

Errors return consistent JSON (`{ message, errors? }`) with `400` (validation / malformed ID), `404` (missing record / route), or `500` (unexpected server error) without exposing stack traces or credentials.

## Database Schema (`CampusLostFoundDB.items`)

- `itemName`, `description`, `location`, `studentName`, `rollNumber` — trimmed, non-empty strings (`rollNumber` stored as string to preserve leading zeros)
- `contactEmail` — valid trimmed lowercase email address
- `reportDate` — valid Date (stored at UTC midnight so the exact selected calendar date is displayed across timezones)
- `reportType` — `'Lost'` or `'Found'`
- `category` — `'Electronics'`, `'ID Card'`, `'Books'`, `'Bags'`, `'Accessories'`, or `'Other'`
- `status` — `'Open'`, `'Claimed'`, or `'Returned'` (defaults to `'Open'`, enforced `'Open'` on create)
- `createdAt`, `updatedAt` — managed automatically via Mongoose `timestamps: true`

## Testing & Verification

1. Run `cd frontend && npm run build` to verify the production Vite bundle builds cleanly.
2. Start backend against MongoDB and test all six API endpoints (`POST /api/items`, `GET /api/items` with and without combined filters and regex metacharacters, `GET /api/items/:id`, `PUT /api/items/:id`, `DELETE /api/items/:id`, `GET /api/dashboard`) plus invalid input, forced `Open` status on create, malformed ObjectId (`400`), missing record (`404`), and `Claimed` vs `Returned` dashboard counts.
3. Verify UI flows in the browser: creating Lost & Found reports, combined search/filters, editing & reload persistence, status transitions (`Open` -> `Claimed` -> `Returned`), direct navigation to `/items/:id`, confirmed deletion, and empty-DB vs no-results states.
4. Remove temporary test records after verification.

## Render Deployment

Included `render.yaml` Blueprint or manual dashboard setup:

1. **Backend Web Service**
   - Root Directory: `backend`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Health Check Path: `/api/health`
   - Environment Variables:
     - `MONGO_URI`: Hosted MongoDB Atlas connection string
     - `CLIENT_URL`: Live deployed frontend origin (e.g., `https://campus-lost-found-portal.onrender.com`)
     - (`PORT` is injected automatically by Render)

2. **Frontend Static Site**
   - Root Directory: `frontend`
   - Build Command: `npm install && npm run build`
   - Publish Directory: `dist`
   - Rewrite Rule: Source `/*` → Destination `/index.html` (Action: `Rewrite`)
   - Environment Variables:
     - `VITE_API_URL`: Deployed backend URL ending in `/api` (e.g., `https://campus-lost-found-api.onrender.com/api`)
