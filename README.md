# ExpertConnect — Real-Time Expert Session Booking System

A full-stack application for booking 1:1 sessions with industry experts, featuring real-time slot updates via Socket.io, race condition prevention, and a polished dark-theme UI.

---

## Tech Stack

**Frontend:** React 18, React Router v6, Socket.io Client, Axios  
**Backend:** Node.js, Express, MongoDB (Mongoose), Socket.io  
**Real-time:** Socket.io (WebSockets with polling fallback)

---

## Features

- ✅ Expert Listing with search, filter by category, and pagination
- ✅ Expert Detail page with available slots grouped by date
- ✅ Real-time slot updates via Socket.io (slot marked booked instantly across all clients)
- ✅ Booking form with full validation (name, email, phone, notes)
- ✅ Double-booking prevention using MongoDB transactions + compound unique index
- ✅ Race condition handling with MongoDB sessions
- ✅ My Bookings lookup by email with status display
- ✅ Booking cancellation (frees the slot in real-time)
- ✅ Proper loading skeletons & error states
- ✅ Responsive design

---

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB running locally (or MongoDB Atlas URI)

### 1. Clone & Setup

```bash
git clone <your-repo-url>
cd expert-booking
```

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and other values
```

**.env**
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/expert-booking
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

```bash
# Seed the database with 9 sample experts
npm run seed

# Start the backend
npm run dev   # development (nodemon)
npm start     # production
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

Create a `.env` in the frontend directory (optional — defaults to proxy):
```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```

```bash
npm start     # Runs on http://localhost:3000
npm run build # Production build
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/experts` | List experts (pagination + search + filter) |
| GET | `/api/experts/:id` | Get expert with available slots |
| POST | `/api/bookings` | Create a booking |
| GET | `/api/bookings?email=` | Get bookings by user email |
| PATCH | `/api/bookings/:id/status` | Update booking status |
| GET | `/api/health` | Health check |

### Query Params for GET /api/experts
- `page` (default: 1)
- `limit` (default: 9)
- `category` — e.g. `Technology`, `Business`
- `search` — full-text search on name/bio

---

## Architecture Decisions

### Double Booking Prevention
Uses two layers of protection:
1. **MongoDB Transaction** — wraps the slot check + mark-booked + create-booking in an atomic session
2. **Compound Unique Index** — on `{ expertId, date, time }` with partial filter `{ status: { $ne: 'Cancelled' } }` as a fallback

### Real-Time Updates
- Socket.io rooms per expert: `expert-{expertId}`
- On booking: server emits `slot-booked` to the room
- On cancellation: server emits `slot-freed`
- Client updates local state immediately without a refetch

### Folder Structure

```
backend/
├── config/
│   ├── db.js          # MongoDB connection
│   └── seed.js        # Database seeding script
├── controllers/
│   ├── expertController.js
│   └── bookingController.js
├── middleware/
│   └── errorHandler.js
├── models/
│   ├── Expert.js
│   └── Booking.js
├── routes/
│   ├── expertRoutes.js
│   └── bookingRoutes.js
└── server.js

frontend/src/
├── pages/
│   ├── ExpertsPage.js       # Listing + search/filter
│   ├── ExpertDetailPage.js  # Detail + real-time slots
│   ├── BookingPage.js       # Booking form + success
│   └── MyBookingsPage.js    # Bookings by email
├── utils/
│   ├── api.js               # Axios instance + API methods
│   └── socket.js            # Socket.io singleton
└── App.js                   # Router + Navbar
```

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `5000` | Backend port |
| `MONGODB_URI` | `mongodb://localhost:27017/expert-booking` | MongoDB connection string |
| `CLIENT_URL` | `http://localhost:3000` | Frontend URL (for CORS) |
| `NODE_ENV` | `development` | Environment |
