# Art & Painting Portfolio

An editorial digital art portfolio and painting gallery application. Artists can publish paintings, manage their collections, and edit their profiles; visitors can browse the gallery, search by keyword, filter by painting category, sort by newest or most liked, like artworks, and leave comments.

## Tech Stack

- **Frontend:** React 18, Vite 6, Tailwind CSS 4, React Router 7, Axios, Lucide React
- **Backend:** Node.js, Express.js, Mongoose 9 (`mongodb` driver 7.9+), bcrypt 6, JSON Web Tokens (JWT), Multer 2, express-validator, Helmet, express-rate-limit, Cloudinary SDK v2
- **Database:** MongoDB

## Project Structure

```text
simpson/
├── PROJECT_BLUEPRINT.md
├── IMPLEMENTATION_PLAN.md
├── BUILD_STATUS.md
├── FINAL_AUDIT_REPORT.md
├── DEPLOYMENT.md
├── README.md
├── .gitignore
├── frontend/
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── app/
│       ├── components/
│       ├── features/
│       ├── lib/
│       └── styles/
└── backend/
    ├── .env.example
    ├── package.json
    ├── package-lock.json
    ├── uploads/
    └── src/
        ├── config/
        ├── middleware/
        ├── models/
        ├── modules/
        ├── services/
        ├── app.js
        └── server.js
```

## Prerequisites

- **Node.js** (`>= 20.19.0`, v22/v24 LTS recommended) and **npm**
- **MongoDB Community Server** running locally (default URI: `mongodb://127.0.0.1:27017/art_painting_portfolio`)

### Starting Local MongoDB

- **macOS (Homebrew):**
  ```bash
  brew tap mongodb/brew
  brew install mongodb-community
  brew services start mongodb-community
  ```
- **Ubuntu / Debian:**
  ```bash
  sudo systemctl start mongod
  sudo systemctl status mongod
  ```
- **Windows:**
  Start the **MongoDB Server** service from Windows Services (`services.msc`) or run `mongod` from your MongoDB installation `bin` folder.

Verify MongoDB is listening on port `27017` (optional check with `mongosh` if installed, or check the backend startup log `Connected to MongoDB`).

## Environment Setup

Create real `.env` files from the provided `.env.example` templates before starting the servers.

1. **Backend environment (`backend/.env`):**
   ```bash
   cp backend/.env.example backend/.env
   ```
   Edit `backend/.env` and replace `JWT_SECRET` with a long random string (`MEDIA_STORAGE=local` requires no cloud credentials):
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/art_painting_portfolio
   JWT_SECRET=replace_with_a_long_random_secret
   CLIENT_URL=http://localhost:5173
   MEDIA_STORAGE=local
   ```

2. **Frontend environment (`frontend/.env`):**
   ```bash
   cp frontend/.env.example frontend/.env
   ```
   Contents of `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

> **Note for macOS users:** If macOS Control Center (AirPlay Receiver) is bound to port `5000`, set `PORT=5001` in `backend/.env` and `VITE_API_URL=http://localhost:5001/api` in `frontend/.env` (or disable AirPlay Receiver in System Settings).

## Running Locally

Open two terminals from the project root:

**Terminal 1 — Backend API (`http://localhost:5000`):**
```bash
cd backend
npm install
npm run dev
```

Health check:
```bash
curl http://localhost:5000/api/health
```
Expected response when MongoDB is running:
`{"status":"ok","database":"connected","storage":"local","timestamp":"..."}`

**Terminal 2 — Frontend (`http://localhost:5173`):**
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Production Build & Deployment

- **Frontend production build check:**
  ```bash
  cd frontend
  VITE_API_URL=https://your-api.example.com/api npm run build
  ```
  Production builds require `VITE_API_URL` to be a remote `https://` URL with the exact `/api` path and no trailing slash, query string, hash, or embedded credentials.
- **Production deployment guide:** See [DEPLOYMENT.md](DEPLOYMENT.md) for hosted MongoDB, Cloudinary media storage (`MEDIA_STORAGE=cloudinary`), strict `CLIENT_URL` CORS allowlist, environment validation, and verification steps.

## API Overview

All endpoints are prefixed with `/api`:

- `GET /api/health` — Server, database, and media storage mode status
- `POST /api/auth/register` — Create artist account
- `POST /api/auth/login` — Sign in and receive JWT
- `GET /api/auth/me` — Get signed-in user
- `GET /api/artworks` — List artworks (`search`, `category`, `sort`, `artist`, `page`, `limit`)
- `GET /api/artworks/:id` — Get single artwork details
- `POST /api/artworks` — Upload painting (`multipart/form-data`, JPEG/PNG/WebP up to 5 MB)
- `PUT /api/artworks/:id` — Update own painting
- `DELETE /api/artworks/:id` — Delete own painting and stored image asset
- `POST /api/artworks/:id/like` — Toggle like on painting
- `GET /api/artworks/:id/comments` — List comments for painting
- `POST /api/artworks/:id/comments` — Add comment
- `DELETE /api/comments/:id` — Delete own comment
- `GET /api/users/:id` — View public artist profile and paginated portfolio (`page`, `limit`)
- `PUT /api/users/me` — Update own name, bio, and profile photo
