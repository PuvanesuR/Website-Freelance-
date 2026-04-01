# FreeLaunch Backend — Setup Guide

## Tech Stack
- **Node.js + Express** — REST API
- **MongoDB Atlas** — cloud NoSQL database
- **Mongoose** — schema & query layer
- **JWT** — authentication tokens
- **bcryptjs** — password hashing

---

## 1. MongoDB Atlas Setup

1. Go to https://cloud.mongodb.com and create a free account
2. Click **Create a New Project** → name it `freelaunch`
3. Click **Build a Database** → choose **Free (M0)** tier
4. Choose a region close to you → click **Create**
5. Set a **username** and **password** — save these!
6. Under **Network Access** → click **Add IP Address** → **Allow Access from Anywhere** (for dev)
7. Click **Connect** on your cluster → **Drivers** → copy the connection string

Your connection string will look like:
```
mongodb+srv://myuser:mypassword@cluster0.abc12.mongodb.net/freelaunch?retryWrites=true&w=majority
```

---

## 2. Local Setup

```bash
# Clone / unzip the project
cd freelaunch-backend

# Install dependencies
npm install

# Create your .env file
cp .env.example .env
```

Open `.env` and fill in:
```
MONGO_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/freelaunch?retryWrites=true&w=majority
JWT_SECRET=any_long_random_string_here
JWT_EXPIRES_IN=7d
PORT=5000
```

```bash
# Start the server (production)
npm start

# Start with auto-reload (development)
npm run dev
```

You should see:
```
✓ MongoDB Atlas connected
✓ Server running on port 5000
```

---

## 3. API Endpoints

### Auth
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register as freelancer or client |
| POST | `/api/auth/login` | Public | Login and get JWT token |
| GET | `/api/auth/me` | Protected | Get current user |

### Users
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/users` | Public | List all freelancers (filter by skills, rate) |
| GET | `/api/users/:id` | Public | Get user profile |
| PATCH | `/api/users/:id` | Protected | Update own profile |

### Projects
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/projects` | Public | List open projects (filter by category, urgency) |
| GET | `/api/projects/:id` | Public | Get project + all bids |
| POST | `/api/projects` | Client only | Post a new project |
| PATCH | `/api/projects/:id` | Client (owner) | Update project |
| DELETE | `/api/projects/:id` | Client (owner) | Delete project |
| POST | `/api/projects/:id/bids` | Freelancer only | Submit a bid |
| PATCH | `/api/projects/:id/bids/:bidId` | Client (owner) | Accept/reject a bid |

---

## 4. Example API Calls

### Register a freelancer
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Arjun Sharma",
    "email": "arjun@example.com",
    "password": "secret123",
    "role": "freelancer",
    "skills": ["React", "Node.js", "MongoDB"]
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{ "email": "arjun@example.com", "password": "secret123" }'
```

### Post a project (use token from login)
```bash
curl -X POST http://localhost:5000/api/projects \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "title": "Build a React dashboard",
    "description": "Need a full admin dashboard with charts and tables",
    "category": "Development",
    "budget": "$3,000–$6,000",
    "timeline": "3 weeks",
    "skills": ["React", "Tailwind", "Chart.js"],
    "urgency": "urgent"
  }'
```

### Submit a bid
```bash
curl -X POST http://localhost:5000/api/projects/PROJECT_ID/bids \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer FREELANCER_TOKEN" \
  -d '{
    "rate": "$85/hr",
    "timeline": "2 weeks",
    "message": "I have built 10+ dashboards like this. Happy to start immediately."
  }'
```

---

## 5. Connecting to the Frontend

In your `freelance-jobs.html`, replace static data with API calls:

```javascript
// Fetch real projects from backend
const res = await fetch('http://localhost:5000/api/projects?category=Development');
const projects = await res.json();
```

---

## 6. Deploying to Production

**Backend:** Deploy to [Render](https://render.com) or [Railway](https://railway.app) — both free tiers work great.
**Database:** Your MongoDB Atlas cluster is already cloud-hosted — no extra steps needed.

Set your environment variables in the platform's dashboard (same as `.env`).
