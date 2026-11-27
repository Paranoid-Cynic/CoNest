# Cooperative Gig Services Platform

CoNest is a cooperative household and community services platform with customer authentication and a worker registration and profile portal.

## Project structure

- `frontend/` — React, Vite, React Router, Axios, Bootstrap and Lucide React
- `backend/` — Express API, Mongoose models and MongoDB connection

Workers can sign up and use their portal immediately. Suspended or rejected accounts remain blocked. The worker dashboard includes service management and reads booking and review records when they exist.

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

The worker portal includes dashboard, profile editing, account settings, and logout. Dashboard booking and rating metrics are derived from stored booking and review records. Customers can now send booking requests for worker services; worker-side request management and customer-review submission are not implemented yet.

The worker dashboard provides service CRUD, booking counts, average ratings, and recent reviews:

- `GET /api/workers/dashboard` — dashboard stats, the signed-in worker's services, and recent reviews
- `GET /api/workers/services` — list the signed-in worker's services
- `GET /api/workers/services/:serviceId` — load one owned service for editing
- `POST /api/workers/services` — create a service and upload up to five images
- `PATCH /api/workers/services/:serviceId` — update an owned service and its images
- `DELETE /api/workers/services/:serviceId` — delete an owned service and its images
- `GET /api/workers/reviews` — list the signed-in worker's latest reviews

Service image files are stored under `backend/uploads/services/`; service and image metadata are stored in MongoDB. Keep that directory on persistent storage in deployments, or replace local disk storage with an object-storage provider before using multiple API instances. The location picker uses Photon for OpenStreetMap-based address suggestions and OpenStreetMap for map previews. For production map display or higher-volume geocoding, integrate Leaflet with a properly configured tile/geocoding provider and follow that provider's usage terms.

## Customer service discovery and booking

Worker-added services are only available through authenticated customer endpoints and are not included in the public landing page catalog:

- `GET /api/customers/services?category=<category>` — list bookable services in one exact category
- `GET /api/customers/services?name=<serviceName>` — list eligible providers for one exact service name
- `GET /api/customers/services/:publicServiceId` — load a service, worker, rating, and recent reviews using its public reference
- `POST /api/customers/bookings` — send a booking request using the service's public reference; the worker is resolved by the backend

These endpoints require a bearer token for a customer account. Worker-added services are discoverable from the User Portal at `/homepage`; the public landing page catalog remains unchanged. Booking requests are checked against the selected service's working hours, available days, price option, and existing confirmed bookings. Customer service responses expose public service references rather than MongoDB document or worker IDs.

## Administrator access

Administrators sign in at `/AdminLogin`. The backend accepts only the configured authorized admin email when its stored account has the `admin` role and a valid password. That account must be provisioned with the `admin` role in MongoDB; entering the email alone never grants admin privileges. Admin-role API routes must use the shared authentication and authorization middleware.
