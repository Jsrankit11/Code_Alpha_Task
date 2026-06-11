# Mini Social Media Platform

A lightweight, high-fidelity cyberpunk social media platform built with Vanilla HTML, CSS, and JS on the frontend, and Node/Express on the backend, using a local file-based JSON database for zero-install reliability.

---

## 🛠️ Tech Stack & Features
- **Frontend**: Plain HTML5, CSS3 (Premium Glassmorphism & custom glowing animations), Vanilla JavaScript.
- **Backend**: Express.js with custom REST endpoints.
- **Database**: Local `db.json` reader/writer database which initializes and auto-saves on each write operation.
- **Features**: User Profiles, broadcast posts (with optional image urls), liking posts, threads of comments, and follow/unfollow connection matrix.

---

## 🚀 Instant Start
Both servers are currently configured and running in the background on your system!

1. **Frontend App**: Open [http://localhost:8000/](http://localhost:8000/) in your web browser.
2. **Backend API**: Running on [http://localhost:5002/](http://localhost:5002/)

---

## 🔑 Demo Profile Credentials
The local database initializes with sample profiles for instant testing:
- **Profile 1**:
  - **Username**: `alice_codes`
  - **Password**: `password123`
- **Profile 2**:
  - **Username**: `bob_builds`
  - **Password**: `password123`

*(Tip: You can open two browser tabs to log in as both profiles, post comments, like each other's posts, and toggle follows in real-time!)*

---

## ⚙️ Manual Server Control
If you ever need to start the servers manually in the future, run:

### 1. Launch Backend API:
```bash
cd backend
npm install
node server.js
```

### 2. Launch Frontend Client:
```bash
cd frontend
# You can open index.html directly, or serve it:
npx serve -l 8000
```
