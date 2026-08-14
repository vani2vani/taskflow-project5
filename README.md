# 📋 TaskFlow — Full-Stack MERN Task Manager

A task management app (Kanban-style board) built with **MongoDB, Express, React, and Node.js** — with JWT
authentication, a full REST API, and a React frontend using hooks and Context for state management.

## Features

- **Authentication:** register/login with hashed passwords (bcrypt) and JWT-based sessions
- **Protected routes:** both on the backend (middleware checks the JWT on every task request) and the frontend
  (can't reach the dashboard without being logged in)
- **Full CRUD on tasks:** create, read, update, delete — each task scoped to its owner (you can't see or edit
  anyone else's tasks, enforced server-side, not just hidden in the UI)
- **Kanban board UI:** three columns (To Do / In Progress / Done), status changes via dropdown, optimistic UI
  updates for a snappy feel
- **Priority levels and due dates**, with overdue tasks flagged visually
- **Responsive, custom-designed UI** (Tailwind CSS with a deliberate color/type system, not default styling)

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router, Axios, Tailwind CSS, Vite |
| Backend | Node.js, Express |
| Database | MongoDB (via Mongoose) |
| Auth | JWT (jsonwebtoken), bcryptjs for password hashing |

## Project Structure

```
taskflow/
├── backend/
│   ├── server.js              # Express app entry point
│   ├── config/db.js            # MongoDB connection
│   ├── models/
│   │   ├── User.js              # User schema + password hashing
│   │   └── Task.js               # Task schema
│   ├── routes/
│   │   ├── authRoutes.js          # register, login, /me
│   │   └── taskRoutes.js           # full CRUD, all protected
│   ├── middleware/
│   │   └── authMiddleware.js        # JWT verification
│   ├── utils/
│   │   └── generateToken.js          # JWT signing
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── main.jsx
    │   ├── App.jsx                # Routes
    │   ├── context/AuthContext.jsx  # Global auth state
    │   ├── api/axios.js              # Axios instance + token interceptor
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── PrivateRoute.jsx
    │   │   ├── TaskCard.jsx
    │   │   └── TaskModal.jsx
    │   └── pages/
    │       ├── Login.jsx
    │       ├── Register.jsx
    │       └── Dashboard.jsx          # The Kanban board
    ├── tailwind.config.js
    ├── vite.config.js
    └── package.json
```

## Setup &amp; Run Locally

### 1. Database — MongoDB Atlas (recommended, free, no local install)

1. Go to mongodb.com/cloud/atlas, create a free account and a free (M0) cluster
2. Create a database user (username + password) under Database Access
3. Under Network Access, allow access from your current IP (or 0.0.0.0/0 for simplicity during development)
4. Click "Connect" on your cluster → "Drivers" → copy the connection string, it looks like:
   `mongodb+srv://<username>:<password>@<cluster-url>/taskflow?retryWrites=true&w=majority`

(Alternative: install MongoDB locally and use `mongodb://127.0.0.1:27017/taskflow` instead — Atlas is simpler
to get running and is genuinely how most real projects are set up today anyway.)

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
# edit .env: paste your MONGO_URI, set any random string as JWT_SECRET
npm run dev
```

You should see `MongoDB connected` and `TaskFlow API running on port 5000`. Test it's alive:
```bash
curl http://localhost:5000/api/health
```

### 3. Frontend

Open a **second terminal**, keep the backend running:
```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**, register an account, and start creating tasks.

## API Endpoints

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Create a new account |
| POST | `/api/auth/login` | No | Log in, returns a JWT |
| GET | `/api/auth/me` | Yes | Get the current logged-in user |
| GET | `/api/tasks` | Yes | Get all tasks for the logged-in user |
| POST | `/api/tasks` | Yes | Create a new task |
| PUT | `/api/tasks/:id` | Yes | Update a task (must be the owner) |
| DELETE | `/api/tasks/:id` | Yes | Delete a task (must be the owner) |

## Interview Talking Points

- **How does auth actually work here, end to end?** On login, the backend verifies the password against the
  bcrypt hash, then signs a JWT containing the user's id. The frontend stores that token (localStorage) and
  attaches it to every subsequent request via an Axios interceptor. The backend's `protect` middleware verifies
  the token on every protected route and attaches the real user to `req.user` before the route handler runs.
- **Why check `task.user.toString() === req.user._id.toString()` on every update/delete?** This is the
  authorization check that stops User A from editing User B's tasks just by guessing a task ID — a very common
  real vulnerability (IDOR — Insecure Direct Object Reference) when people forget this exact check. Worth
  knowing the distinction if asked: authentication confirms who you are (the JWT check), authorization confirms
  what you're allowed to do (this ownership check) — two different concerns, both needed.
- **Why does the login route return the same "Invalid email or password" message whether the email doesn't
  exist or the password is wrong?** Prevents user enumeration — a different message for each case would let an
  attacker discover which emails have accounts.
- **What's the optimistic update in the status dropdown doing?** The UI updates immediately when you change a
  task's status, before the server confirms it — this makes the app feel instant. If the request fails, the
  change gets rolled back. Worth mentioning as a real UX pattern in production apps.

## Deploying It Live

- **Backend:** Render or Railway (free tier) — set the environment variables (`MONGO_URI`, `JWT_SECRET`) in
  their dashboard, don't commit `.env`
- **Frontend:** Vercel or Netlify (free tier, both deploy React/Vite apps directly from GitHub) — set
  `VITE_API_URL` to your deployed backend's URL
- **Database:** already cloud-hosted if you used MongoDB Atlas

## Possible Extensions

- Drag-and-drop between columns (react-beautiful-dnd or @dnd-kit) instead of the status dropdown
- Task comments/activity log
- Shared boards with multiple users (invite teammates)
- Email notifications for approaching due dates
- Dark mode

## Author

Built by Vani — Final Year CSE, NIT Jamshedpur.
