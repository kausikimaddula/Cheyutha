# Cheyutha Backend (Express + MongoDB)

## Setup
1. Copy `.env.example` to `.env` and fill values.
2. Install deps:
   - `npm install`
3. Start MongoDB locally (or use MongoDB Atlas and set `MONGODB_URI`).
4. Seed the admin user:
   - `npm run seed:admin`
   - If you need to reset the admin password to match `.env`, run:
     - PowerShell: `$env:ADMIN_FORCE='true'; npm run seed:admin`
5. Run the server:
   - `npm run dev`

## Cloudinary (optional)
Proof photos can be stored either:
- Locally in `backend/uploads` (default), or
- In Cloudinary (recommended for cloud deployments)

To enable Cloudinary, set these in `.env`:
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Server runs at `http://localhost:5000` by default.

## Key Endpoints
- `POST /api/donations` create donation + receipt
- `GET /api/donations?donorId=...` list donations for donor
- `GET /api/receipts/:transactionId?donorId=...` get receipt JSON
- `GET /api/receipts/:transactionId/pdf?donorId=...` download receipt PDF

### Donor auth
- `POST /api/auth/signup` create donor account
- `POST /api/auth/login` login donor account
- `GET /api/me` donor profile (requires `Authorization: Bearer <token>`)
- `GET /api/me/donations` donor donations (requires `Authorization: Bearer <token>`)

### Admin
- `POST /api/admin/auth/login` admin login
- `GET /api/admin/donations` admin list donations
- `POST /api/admin/donations/:donationId/photos` upload proof photos (multipart)
