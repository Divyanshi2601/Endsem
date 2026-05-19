# CivicAI – AI-Based Smart Complaint Management System

> AI308B ESE Project | MERN Stack + OpenAI GPT

---

## 📁 Project Structure

```
complaint-system/
├── backend/                  # Node.js + Express API
│   ├── controllers/          # Business logic
│   ├── models/               # Mongoose schemas
│   ├── middleware/           # JWT auth middleware
│   ├── routes/               # API routes
│   ├── server.js             # Entry point
│   └── .env.example
├── frontend/                 # React + Vite
│   ├── src/
│   │   ├── pages/            # Dashboard, Register, Complaints, Search, Auth
│   │   ├── components/       # Layout, Sidebar
│   │   ├── context/          # AuthContext (JWT)
│   │   └── api/              # Axios instance
│   └── .env.example
└── README.md
```

---

## ⚙️ Prerequisites

- Node.js v18+
- MongoDB Atlas account (free tier)
- OpenAI API key (platform.openai.com → API keys)

---

## 🚀 Local Setup

### Step 1 – Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/civic-ai-complaints.git
cd complaint-system
```

### Step 2 – Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your keys
npm run dev
```

### Step 3 – Frontend Setup
```bash
cd ../frontend
npm install
cp .env.example .env
# Optionally edit VITE_API_URL
npm run dev
```

Open http://localhost:5173

---

## 🔑 Environment Variables

### Backend `.env`
```
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/complaintdb
JWT_SECRET=some_random_secret_key
OPENAI_API_KEY=sk-...
```

### Frontend `.env`
```
VITE_API_URL=http://localhost:5000/api
```

---

## 📡 API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | /api/auth/signup | Register user | ❌ |
| POST | /api/auth/login | Login | ❌ |
| GET | /api/auth/me | Get current user | ✅ |
| POST | /api/complaints | Add complaint | ❌ |
| GET | /api/complaints | Get all complaints | ❌ |
| GET | /api/complaints/:id | Get one complaint | ❌ |
| PUT | /api/complaints/:id | Update status | ✅ Admin |
| DELETE | /api/complaints/:id | Delete complaint | ✅ Admin |
| GET | /api/complaints/search?location= | Search by location | ❌ |
| POST | /api/ai/analyze | AI analysis | ❌ |

---

## 🌐 Render Deployment

### Backend (Web Service)
- Build Command: `npm install`
- Start Command: `node server.js`
- Add all env vars in Render dashboard

### Frontend (Static Site)
- Build Command: `npm install && npm run build`
- Publish Directory: `dist`
- Add `VITE_API_URL=https://your-backend.onrender.com/api`

---

## 👥 Features

- ✅ Complaint Registration with validation
- ✅ Complaint Listing with filters (category, status)
- ✅ Search by Location
- ✅ AI-powered priority detection, dept recommendation, summary & auto-response
- ✅ JWT Authentication (signup/login)
- ✅ Admin can update/delete complaints
- ✅ Responsive dark UI
