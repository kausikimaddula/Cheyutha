# Cheyutha Donation Website (Full Stack)

A full-stack donation platform with:
- React (Vite) frontend
- Node.js + Express backend
- MongoDB (Mongoose)
- Digital receipts (JSON + PDF)
- Admin login + proof photo uploads (enforced within 24 hours)

## Project structure
- `frontend/` React app
- `backend/` Express API

## Prerequisites
- Node.js 18+ recommended
- MongoDB running locally **or** MongoDB Atlas connection string

## Backend setup (Express)
From `backend/`:
1. Install deps:
   - `npm install`
2. Create env:
   - Copy `backend/.env.example` to `backend/.env`
   - Set `MONGODB_URI` (local or Atlas)
   - Set a strong `JWT_SECRET`
3. Start MongoDB (local): ensure `mongodb://127.0.0.1:27017` is reachable.
4. Seed admin:
   - `npm run seed:admin`
5. Run backend:
   - `npm run dev`

### Optional: Cloudinary for proof photos
If you want proof photos to be stored in Cloudinary (instead of `backend/uploads`), set in `backend/.env`:
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Backend default: `http://localhost:5000`

## Frontend setup (React)
From `frontend/`:
1. Install deps:
   - `npm install`
2. Create env:
   - Copy `frontend/.env.example` to `frontend/.env`
   - Ensure `VITE_API_BASE_URL=http://localhost:5000`
3. Run frontend:
   - `npm run dev`

Frontend default: `http://localhost:5173`

## How to use
### Donor flow
1. Open `http://localhost:5173`

You can donate in two ways:

**A) With an account (recommended)**
1. Create an account at `/signup` and login at `/login`
2. Donate on the Donate page
3. Visit Dashboard to see donations linked to your account (`/api/me/donations`)

**B) As a guest (no login)**
1. Donate on the Donate page
2. After success you’ll see a receipt (and can download PDF)
3. Visit Dashboard and enter your Donor ID to see donation history + proof photos

Guest donor identity is stored locally in your browser as a generated `donorId`.

### Admin flow
1. Seed admin with `backend/npm run seed:admin`
2. Login at `http://localhost:5173/admin/login`
3. In Admin Panel:
   - Upload proof photos for a donation (only within 24 hours)
   - View receipt JSON
   - Download receipt PDF

## API overview
- `POST /api/donations` Create donation + receipt
- `GET /api/donations?donorId=...` List donor’s donation history
- `GET /api/receipts/:transactionId?donorId=...` Receipt JSON
- `GET /api/receipts/:transactionId/pdf?donorId=...` Receipt PDF

### Donor auth
- `POST /api/auth/signup` Create donor account
- `POST /api/auth/login` Login donor account
- `GET /api/me` Get donor profile (requires Bearer token)
- `GET /api/me/donations` List donations for logged-in donor (requires Bearer token)

### Admin
- `POST /api/admin/auth/login` Admin login
- `GET /api/admin/donations` Admin list donations
- `POST /api/admin/donations/:donationId/photos` Upload proof photos (multipart)
- `GET /api/admin/donations/:donationId/receipt` Admin receipt JSON
- `GET /api/admin/donations/:donationId/receipt/pdf` Admin receipt PDF

## Notes
- Payment is simulated (checkbox confirm) to keep the project gateway-agnostic.
- For real payments, replace the simulated step with your gateway (Razorpay/Stripe/etc.) and verify signatures server-side.
