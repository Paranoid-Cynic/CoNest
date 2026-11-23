# Cooperative Gig Services Platform

Initial full-stack foundation for a cooperative household and community services platform.

## Project structure

- `frontend/` — React, Vite, React Router, Axios, Bootstrap and Lucide React
- `backend/` — Express API, Mongoose models and MongoDB connection

The current pages are placeholders. Authentication, booking and other business workflows are not implemented.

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
