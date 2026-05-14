# 💪 FitTrack

> A full-stack fitness tracking web application built with MongoDB, Express.js, React.js, and Node.js — perfect for college projects, internships, portfolios, and GitHub showcase.

---

# 🌟 Project Overview

**FitTrack** is a **MERN Stack fitness tracker** that provides a complete personal health management experience through a modern, responsive web interface.

✅ Secure JWT authentication with BCrypt password hashing  
✅ Workout management with categories, duration, and calories  
✅ Daily water intake tracking with goal setting  
✅ Weight logging with visual line chart progress  
✅ BMI calculator with metric and imperial support  
✅ Real-time dashboard with charts and activity summary  

---

# 🧠 What Problem Does This Solve?

Tracking fitness progress manually is inconsistent and inefficient. FitTrack solves this by providing:

- A **secure personal workspace** with JWT-based authentication
- **Centralized workout logging** with category and calorie tracking
- **Daily water and weight tracking** with visual progress indicators
- A **real-time dashboard** for an instant overview of all health metrics

---

# 🚀 Key Features

## 🔐 1. JWT Authentication

- Secure **register / login** with bcrypt password hashing
- JWT token-based session management
- Protected routes with auth middleware

---

## 📊 2. Dashboard

- Summary cards with key health metrics
- Pie charts and line chart visualizations
- Water intake progress indicator
- Recent activity overview

---

## 🏋️ 3. Workout Manager

- **Add, edit, delete** workouts
- Assign **category, duration, and calories** per workout
- View **workout statistics** at a glance

---

## 💧 4. Water Tracker

- Daily intake tracking with **goal setting**
- Add or remove glasses with one click
- View **7-day history**

---

## ⚖️ 5. Weight Tracker

- Log weight entries with timestamps
- View **line chart progress** over time
- Delete individual entries

---

## 📏 6. BMI Calculator

- Supports **metric and imperial** units
- Category classification output
- Saves and displays **BMI history**

---

# 🏗️ System Architecture

```text
User Registers / Logs In
        ↓
JWT Token Issued & Stored
        ↓
Dashboard — View Health Summary & Charts
        ↓
Log Workouts — Category, Duration, Calories
        ↓
Track Water Intake — Daily Goal & History
        ↓
Log Weight — View Line Chart Progress
        ↓
Calculate BMI — Metric / Imperial Support
        ↓
All Data Stored in MongoDB via Mongoose
```

---

# 📂 Project Structure

```text
fitness-tracker/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env.example
│   └── server.js
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       │   └── shared/
│       ├── context/
│       ├── pages/
│       ├── utils/
│       ├── App.js
│       └── index.css
└── README.md
```

---

# 📖 File Descriptions

| File / Folder | Purpose |
|---|---|
| `backend/config/` | Database configuration |
| `backend/controllers/` | Route handlers (auth, workout, water, weight, bmi) |
| `backend/middleware/` | JWT auth middleware |
| `backend/models/` | Mongoose models (User, Workout, Water, Weight, BMI) |
| `backend/routes/` | Express route definitions |
| `backend/server.js` | Backend entry point |
| `frontend/src/context/` | AuthContext for global state |
| `frontend/src/pages/` | Dashboard, Workouts, Water, Weight, BMI, Login, Register |
| `frontend/src/utils/` | Axios instance with interceptors |
| `frontend/src/App.js` | Routes and auth guards |
| `frontend/src/index.css` | Tailwind CSS and custom styles |

---

# 🔌 API Endpoints

## Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user (protected) |
| PUT | `/api/auth/profile` | Update profile (protected) |

---

## Workouts

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/workouts` | Get all workouts |
| GET | `/api/workouts/stats` | Get workout statistics |
| POST | `/api/workouts` | Create new workout |
| PUT | `/api/workouts/:id` | Update workout |
| DELETE | `/api/workouts/:id` | Delete workout |

---

## Water Intake

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/water/today` | Get today's water intake |
| POST | `/api/water/add` | Add / remove glasses |
| PUT | `/api/water/goal` | Update daily goal |
| GET | `/api/water/history` | Get 7-day history |

---

## Weight

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/weight` | Get weight history |
| POST | `/api/weight` | Log new weight |
| DELETE | `/api/weight/:id` | Delete entry |

---

## BMI

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/bmi/calculate` | Calculate and save BMI |
| GET | `/api/bmi/history` | Get BMI history |

---

# ⚙️ Technologies Used

## Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT (jsonwebtoken)
- bcryptjs
- CORS, dotenv

## Frontend
- React.js 18 (Hooks + Context API)
- React Router v6
- Tailwind CSS
- Axios (with interceptors)
- Recharts (pie chart, line chart)

---

# 🎓 Skills Demonstrated

✅ REST API design with Express.js  
✅ MongoDB schema design with Mongoose  
✅ JWT-based authentication flow  
✅ Password hashing with bcrypt  
✅ React Context API for global state  
✅ Protected routes with React Router  
✅ Axios interceptors for auth headers  
✅ Responsive UI with Tailwind CSS  
✅ Data visualization with Recharts  
✅ CRUD operations (Create, Read, Update, Delete)  
✅ MVC folder structure (Models, Controllers, Routes)  

---

# 🔄 Complete Application Flow

```text
Clone Repository
        ↓
Setup Backend — Install Dependencies & Configure .env
        ↓
Start Backend Server at http://localhost:5000
        ↓
Setup Frontend — Install Dependencies
        ↓
Start Frontend at http://localhost:3000
        ↓
Register Account & Log In
        ↓
Track Workouts, Water, Weight & BMI
        ↓
View Dashboard — Charts & Health Summary
```

---

# 🛠️ Installation Guide

## 1️⃣ Clone the Repository

```bash
git clone https://github.com/yourusername/fitness-tracker.git
cd fitness-tracker
```

---

## 2️⃣ Setup the Backend

```bash
cd backend
npm install
```

Create a `.env` file:

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/fitness-tracker
JWT_SECRET=your_super_secret_key_change_this
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

> For **MongoDB Atlas**, replace `MONGO_URI` with your connection string:
> `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/fitness-tracker`

Start the backend:

```bash
npm run dev
```

Backend runs at:

```text
http://localhost:5000
```

---

## 3️⃣ Setup the Frontend

```bash
cd ../frontend
npm install
npm start
```

Frontend runs at:

```text
http://localhost:3000
```

---

## 4️⃣ (Optional) Run Both Together

```bash
npm install
npm run dev
```

---

# 📈 Future Improvements

- [ ] Calorie intake / meal tracking
- [ ] Push notifications for hydration reminders
- [ ] Mobile app with React Native
- [ ] Cloud deployment on Render / Railway
- [ ] PDF fitness report generation
- [ ] Social features — share progress with friends

---

# 🎯 Project Summary

### One-Line Description

> "A full-stack MERN fitness tracker with JWT authentication, workout and water logging, weight tracking, BMI calculation, and a real-time dashboard with Recharts visualizations."

---

# 👨‍💻 Author

## Devansh Rai

IT & Full-Stack Development Enthusiast  
MERN Stack | REST APIs | Data Visualization

---

# 🤝 Contributing

Pull requests are welcome! For major changes, please open an issue first.

---

# 📄 License

This project is licensed under the **MIT License** — free to use for personal and commercial projects.

---

# ⭐ If You Like This Project

Give it a ⭐ on GitHub and support the project!