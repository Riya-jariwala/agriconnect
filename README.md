# 🌾 AgriConnect — Direct Farmer to Retailer Platform

> Eliminating brokers. Empowering farmers. Connecting India's agriculture directly.

---

## 🚀 Tech Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Frontend   | React.js, React Router v6, Tailwind CSS |
| Backend    | Node.js, Express.js, Socket.io          |
| Database   | MongoDB Atlas (Mongoose ODM)            |
| Auth       | JWT + bcryptjs                          |
| Real-time  | Socket.io (chat + delivery updates)     |
| File Upload| Multer                                  |

---

## 📁 Project Structure

```
agriconnect/
├── frontend/                  # React App (Vite)
│   ├── src/
│   │   ├── pages/
│   │   │   ├── auth/          # Login, Register
│   │   │   ├── farmer/        # Farmer dashboard, crops, orders, chat
│   │   │   ├── retailer/      # Retailer market, orders, chat
│   │   │   └── admin/         # Admin panel
│   │   ├── components/
│   │   │   ├── common/        # Navbar, ProtectedRoute, shared UI
│   │   │   ├── farmer/        # Farmer-specific components
│   │   │   ├── retailer/      # Retailer-specific components
│   │   │   └── admin/         # Admin-specific components
│   │   ├── context/           # AuthContext (global state)
│   │   ├── services/          # Axios API instance
│   │   ├── socket/            # Socket.io client
│   │   ├── hooks/             # Custom React hooks
│   │   └── utils/             # Helper functions
│   └── package.json
│
└── backend/                   # Node.js + Express API
    ├── src/
    │   ├── routes/            # API route definitions
    │   ├── controllers/       # Business logic per route
    │   ├── models/            # Mongoose schemas
    │   ├── middleware/        # Auth, upload, error handling
    │   ├── socket/            # Socket.io event handlers
    │   ├── config/            # DB connection
    │   └── utils/             # Helper utilities
    ├── uploads/               # Uploaded crop images
    └── server.js              # Entry point
```

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (free tier works)
- npm or yarn

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd agriconnect
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create `.env` file (copy from `.env.example`):
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/agriconnect
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

Start backend:
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 4. Open in browser
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api/health

---

## 👥 User Roles

| Role     | Capabilities                                              |
|----------|-----------------------------------------------------------|
| Farmer   | List crops, manage orders, chat, track delivery           |
| Retailer | Browse market, place orders, chat, track delivery         |
| Admin    | Manage all users, crops, orders, view analytics           |

---

## 📋 API Endpoints (Overview)

| Module    | Base Route       |
|-----------|-----------------|
| Auth      | /api/auth        |
| Crops     | /api/crops       |
| Orders    | /api/orders      |
| Chat      | /api/chat        |
| Transport | /api/transport   |
| Admin     | /api/admin       |

---

## 🏗️ Build Steps

- [x] Step 1: Project Setup & Configuration
- [ ] Step 2: Database Models (Mongoose Schemas)
- [ ] Step 3: Auth API + Login/Register UI
- [ ] Step 4: Crop Listing API + Marketplace UI
- [ ] Step 5: Orders API + Order Management UI
- [ ] Step 6: Chat (Socket.io) API + Chat UI
- [ ] Step 7: Transport & Delivery Tracking
- [ ] Step 8: Admin Dashboard

---

## 🙏 Purpose

Built as a college project to solve the real problem of broker dependency in Indian agriculture. AgriConnect empowers farmers to earn fair prices and helps retailers source fresh produce directly.
