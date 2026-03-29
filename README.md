# PulseFix

PulseFix is a mobile-first utility issue reporting and tracking app built for fast outage reporting, transparent progress updates, and a clean MVP demo flow.

## Problem

In many communities, reporting outages is still slow, manual, and opaque. People often rely on calls, chat messages, or informal groups and still do not know whether an issue was received or when it will be resolved.

## Solution

PulseFix gives users a simple way to:

- report utility issues instantly
- see all submitted reports in one place
- track the status of each ticket from pending to resolved

## Features

- Report issue flow with issue type, scope, and description
- Reports list with status badges, timestamps, and quick tracking access
- Detailed tracking screen with a simple status timeline
- REST API for creating, listing, retrieving, and updating reports
- Loading states and error handling
- Demo-safe fallback data when the backend is unavailable
- Mobile-first UI with rounded cards and clean spacing

## Tech Stack

- Frontend: React Native, Expo, TypeScript, Zustand, Axios
- Backend: Node.js, Express, TypeScript
- Data: In-memory report store for MVP/demo speed

## Folder Structure

```text
backend/
  src/
    controllers/
    models/
    routes/
    services/

frontend/
  src/
    components/
    screens/
    services/
    store/
```

## API Endpoints

- `POST /reports`
- `GET /reports`
- `GET /reports/:id`
- `PATCH /reports/:id/status`

Example report shape:

```json
{
  "id": "14756792",
  "title": "Power outage",
  "type": "power",
  "scope": "estate",
  "description": "The entire block has been without power since morning.",
  "status": "pending",
  "createdAt": "2026-03-29T08:00:00.000Z"
}
```

## Run Locally

### 1. Start the backend

```bash
cd backend
npm install
npm run dev
```

The API runs on `http://localhost:5000`.

### 2. Start the frontend

```bash
cd frontend
npm install
npx expo start
```

For Android emulator use:

```bash
npm run android
```

If you are using the Android emulator and want the frontend to reach the local backend, the app is already configured to use `http://10.0.2.2:5000`.

For a physical device, set:

```bash
EXPO_PUBLIC_API_BASE_URL=http://YOUR_LOCAL_IP:5000
```

## MVP Notes

- The backend currently uses in-memory storage, so data resets when the server restarts.
- The frontend includes fallback demo data so the UI can still be demonstrated if the API is down.
- The app currently focuses on the core MVP flow rather than authentication or persistent storage.

## What This Demonstrates

- Clear full-stack project structure
- Reasonable requirement interpretation from an open brief
- A clean, usable mobile MVP
- Backend and frontend integration with graceful failure handling
