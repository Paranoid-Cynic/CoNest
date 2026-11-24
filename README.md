# Cooperative Gig Services Platform

CoNest is a cooperative household and community services platform with customer authentication and a worker registration and profile portal.

## Project structure

- `frontend/` — React, Vite, React Router, Axios, Bootstrap and Lucide React
- `backend/` — Express API, Mongoose models and MongoDB connection

Workers can sign up and use their portal immediately. Suspended or rejected accounts remain blocked. Job and booking management are not implemented yet.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- A MongoDB Atlas connection string for running the API

## Setup

Install dependencies from each package directory:

```powershell
Set-Location frontend
npm install
Copy-Item .env.example .env
npm run dev
```

In a second terminal:

```powershell
Set-Location backend
npm install
Copy-Item .env.example .env
```

Set `MONGO_URI` in `backend/.env` to your MongoDB Atlas connection string, then run:

```powershell
npm run dev
```

The frontend runs at `http://localhost:5173` and the API runs at `http://localhost:5000` by default. The API health check is available at `/api/health`.

## Worker registration and portal

Select **Become a Worker** in the navigation to create a worker account. Registration creates an active CoNest user with the worker role, hashes the password, and saves the service profile in MongoDB. Workers can sign in on the existing login page and are sent to `/worker/dashboard`.

Worker profile and password endpoints require a bearer token for a worker account:

- `POST /api/workers/register` — create a worker account and profile
- `GET /api/workers/me` — load the signed-in worker profile
- `PATCH /api/workers/me` — update profile details and availability
- `PATCH /api/workers/me/password` — change the account password

The worker portal includes dashboard, profile editing, account settings, and logout. It does not show job, booking, earnings, or rating data because those features are not supported by the backend yet.

## Administrator access

Administrators sign in at `/AdminLogin`. The backend accepts only the configured authorized admin email when its stored account has the `admin` role and a valid password. That account must be provisioned with the `admin` role in MongoDB; entering the email alone never grants admin privileges. Admin-role API routes must use the shared authentication and authorization middleware.
