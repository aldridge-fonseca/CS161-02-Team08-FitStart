# FitStart — Technical Plan

## Overview

**FitStart (StartStrong)** is a fitness onboarding web app for beginners. It generates a personalized plan based on user inputs, provides a dashboard to track progress, and includes a 3D muscle visualization module.

**Team**: Team 8 — Aldridge Fonseca (Lead), Hodo Abdulkarim | CS 161 Spring 2026, SJSU
**Timeline**: ~50 days | **Demo**: Local (Docker)

---

## 3 Development Tracks

| Track | Scope | Owner |
|-------|-------|-------|
| **T1** | Authentication + Dashboard + Data Visualization | Aldridge |
| **T2** | Fitness Plan Generation | Aldridge / Hodo |
| **T3** | 3D Muscle Model (standalone module, integrated later) | Hodo |

---

## Tech Stack

### Frontend

| Tool | Version | Purpose |
|------|---------|---------|
| React | 18.x | UI framework |
| Vite | 5.x | Dev server + bundler |
| React Router | v6 | Client-side routing |
| TailwindCSS | 3.x | Utility-first styling |
| Recharts | 2.x | Charts (line, bar, area) |
| Axios | 1.x | HTTP client for API calls |

### Backend

| Tool | Version | Purpose |
|------|---------|---------|
| Node.js | 20 LTS | Runtime |
| Express | 4.x | Web framework |
| Mongoose | 8.x | MongoDB ODM |
| bcrypt | 5.x | Password hashing |
| jsonwebtoken | 9.x | JWT auth tokens |
| dotenv | 16.x | Environment variable loading |
| cors | 2.x | Cross-origin requests |

### Infrastructure

| Tool | Purpose |
|------|---------|
| Docker + Docker Compose | Containerized dev environment |
| MongoDB 7 | Database (official Docker image) |

---

## Project Structure

```
FitStart/
├── docker-compose.yml
├── client/
│   ├── Dockerfile
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── context/AuthContext.jsx
│       ├── services/api.js
│       ├── pages/
│       │   ├── Login.jsx
│       │   ├── Register.jsx
│       │   ├── Onboarding.jsx
│       │   ├── Dashboard.jsx
│       │   ├── Stats.jsx
│       │   └── Settings.jsx
│       └── components/
│           ├── Navbar.jsx
│           ├── ExerciseCard.jsx
│           ├── CalorieLogger.jsx
│           ├── ProgressRing.jsx
│           ├── WeightChart.jsx
│           ├── CalorieChart.jsx
│           └── MuscleModelSlot.jsx   # Placeholder for Track 3
├── server/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── index.js
│       ├── config/db.js
│       ├── middleware/auth.js
│       ├── models/
│       │   ├── User.js
│       │   ├── FitnessPlan.js
│       │   └── DailyLog.js
│       ├── routes/
│       │   ├── auth.js
│       │   ├── users.js
│       │   ├── plan.js
│       │   ├── log.js
│       │   └── stats.js
│       ├── controllers/
│       ├── services/
│       │   └── planGenerator.js
│       └── data/
│           └── templates/            # JSON exercise plan templates
└── Reference/
```

---

## Docker Setup

`docker-compose up` starts 3 containers:

| Container | Image/Build | Port |
|-----------|-------------|------|
| `client` | React Vite dev server | 5173 → 5173 |
| `server` | Node/Express | 3000 → 3000 |
| `mongo` | mongo:7 | 27017 → 27017 |

---

## Database Models

### User
```
email, passwordHash, name, height, weight, goalWeight,
activityLevel (sedentary | light | moderate | active),
fitnessGoal (lose_weight | build_muscle | general_fitness),
onboardingComplete (boolean),
createdAt
```

### FitnessPlan
```
userId, planName, startDate, status (active | completed),
dailyCalorieTarget,
weeks: [{
  weekNumber,
  days: [{
    day,
    exercises: [{ name, sets, reps, duration, muscleGroups[] }],
  }]
}]
```

### DailyLog
```
userId, date,
caloriesConsumed,
exercisesCompleted: [{ name, completed (boolean) }],
notes
```

### WeeklyCheckIn
```
userId, planId, weekNumber, currentWeight, feeling (1-5), date
```

---

## API Endpoints

| Method | Route | Track | Purpose |
|--------|-------|-------|---------|
| POST | /api/auth/register | T1 | Signup |
| POST | /api/auth/login | T1 | Login → returns JWT |
| GET | /api/auth/me | T1 | Get current user |
| PUT | /api/users/profile | T1 | Update profile/goals |
| PUT | /api/users/password | T1 | Change password |
| POST | /api/plan/generate | T2 | Generate plan from user data |
| GET | /api/plan/current | T2 | Get active plan |
| POST | /api/plan/checkin | T2 | Weekly check-in |
| POST | /api/log | T1 | Log calories + exercises |
| GET | /api/log/:date | T1 | Get log for a date |
| GET | /api/stats/overview | T1 | Dashboard summary data |
| GET | /api/stats/weight | T1 | Weight trend for charts |
| GET | /api/stats/calories | T1 | Calorie history for charts |
| GET | /api/stats/streaks | T1 | Streak data for charts |
| GET | /api/exercises | T3 | Exercise list with muscleGroups |

All routes except register/login require `Authorization: Bearer <JWT>` header.

---

## Auth Flow

1. **Signup**: `POST /api/auth/register` → hash password with bcrypt → save User → return JWT
2. **Onboarding**: `PUT /api/users/profile` → save preferences → set `onboardingComplete: true`
3. **Login**: `POST /api/auth/login` → find user → bcrypt.compare → return JWT
4. **Protected requests**: JWT sent in Authorization header → `auth.js` middleware decodes → attaches `req.userId`

Frontend stores JWT in localStorage. `AuthContext` provides `user`, `login()`, `logout()` to all components.

---

## Fitness Plan Generation (T2) — Simple & Flexible

**Current approach**: Template-based. This may change later.

**Input** (from user profile):
```json
{
  "fitnessGoal": "lose_weight",
  "activityLevel": "sedentary",
  "weight": 180,
  "goalWeight": 160
}
```

**Output** (generated plan):
```json
{
  "planName": "Beginner Weight Loss - 4 Weeks",
  "dailyCalorieTarget": 1800,
  "weeks": [
    {
      "weekNumber": 1,
      "days": [
        {
          "day": "Monday",
          "exercises": [
            { "name": "Walking", "duration": "30 min", "muscleGroups": ["legs", "cardio"] },
            { "name": "Bodyweight Squats", "sets": 3, "reps": 10, "muscleGroups": ["quads", "glutes"] }
          ]
        }
      ]
    }
  ]
}
```

**How it works**:
1. `POST /api/plan/generate` reads user profile
2. `planGenerator.js` matches goal + activity level → picks template from `data/templates/`
3. Calorie target personalized from weight (simple TDEE formula)
4. Plan saved to MongoDB, returned to frontend

The `muscleGroups[]` array on each exercise is the **integration contract for Track 3**.

---

## 3D Model Integration Point (T3)

Track 3 is developed separately by Hodo. The only contract:

```jsx
{/* Dashboard.jsx — slot for 3D model */}
<MuscleModelSlot muscleGroups={selectedExercise?.muscleGroups || []} />
```

**Input**: `muscleGroups: string[]` (e.g., `["quads", "glutes", "hamstrings"]`)
**Output**: Renders highlighted 3D model (or placeholder if not ready)

No other dependencies. Track 3 can be developed and tested independently.

---

## Dashboard Data Flow

When user opens `/dashboard`:

```
Frontend loads → calls in parallel:
  GET /api/plan/current    → today's exercises + calorie target
  GET /api/log/today       → what user already logged today
  GET /api/stats/overview  → streak count, weight progress %

User actions:
  Check off exercise → POST /api/log (upsert today's log)
  Log calories       → POST /api/log (upsert today's log)
```

---

## Charts (Recharts)

`/stats` page fetches:

| Endpoint | Data Shape | Chart Type |
|----------|-----------|------------|
| GET /api/stats/weight | `[{ date, weight }]` | Line chart |
| GET /api/stats/calories | `[{ date, calories }]` | Bar chart |
| GET /api/stats/streaks | `[{ date, completed }]` | Heatmap / calendar |

---

## Build Phases

| Phase | Days | Scope | Depends On |
|-------|------|-------|------------|
| **0 — Scaffolding** | 1–2 | Docker, project structure, DB connection | — |
| **1 — Auth** | 3–10 | Register, login, JWT, onboarding form | Phase 0 |
| **2 — Plan Gen** | 8–18 | Template engine, exercise seed data, generate endpoint | Phase 1 |
| **3 — Dashboard** | 15–28 | Dashboard page, calorie/exercise logging, daily view | Phase 1 + 2 |
| **4 — Charts** | 25–35 | Stats endpoints, Recharts integration | Phase 3 |
| **5 — Account** | 30–40 | Settings page, profile edit, password change | Phase 1 |
| **6 — Integration** | 36–45 | 3D model slot, polish, responsive design | Phase 3 |
| **7 — Demo Prep** | 46–50 | Bug fixes, seed data, demo script | All |
