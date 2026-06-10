# CodeAlpha Full Stack Development Internship Repository

Welcome to my submission repository for the **CodeAlpha Full-Stack Development Internship**. This repository contains three separate, premium full-stack applications designed to demonstrate database schemas, routing APIs, socket communication, state systems, and responsive styling.

---

## 📂 Repository Structure

This repository is organized into three distinct project folders, each containing separate frontend and backend directories:

```text
CodeAlpha_FullStack_Internship/
│
├── ECommerce-Store/              # Project 1: MERN E-Commerce Platform
│   ├── backend/                  # Node/Express + Mongoose (Port 5000)
│   └── frontend/                 # React/Vite + Tailwind (Port 3000)
│
├── Social-Media-App/             # Project 2: MERN Social Networking App
│   ├── backend/                  # Node/Express + Mongoose (Port 5001)
│   └── frontend/                 # React/Vite + Tailwind (Port 3001)
│
└── Project-Management-Tool/      # Project 3: Collaborative Kanban Workspace
    ├── backend/                  # Node/Express + Mongoose + Socket.io (Port 5002)
    └── frontend/                 # React/Vite + Tailwind + Sockets (Port 3002)
```

---

## 🛠️ Common Prerequisites

Before running any project, ensure you have the following installed on your machine:
*   **Node.js** (v16.x or higher recommended)
*   **npm** (v8.x or higher)
*   **MongoDB Local Instance** (running on `mongodb://127.0.0.1:27017` or a MongoDB Atlas URI connection string)

---

## 🛒 Project 1: E-Commerce Store

A MERN-stack shopping interface with JWT authentication, a shopping cart, and a full admin management suite.

### ✨ Key Features
*   **User Registration & Login**: Hashed passwords (bcrypt) and protected JWT tokens.
*   **Shopping Cart**: Save state locally, modify quantities, and remove items.
*   **Checkout & Mock Payment**: Input address and choose mock payment gateways with an interactive payment simulator.
*   **Order History**: View lists of past orders with detailed items, costs, and prepared delivery statuses.
*   **Admin Dashboard**: Manage inventory catalog (CRUD additions/edits/deletions) and mark orders as delivered.
*   **Interactive Reviews**: Leave star ratings and review comments on product pages.

### 🚀 Getting Started (E-Commerce)
1.  **Open a terminal** and navigate to the backend folder:
    ```bash
    cd ECommerce-Store/backend
    npm install
    ```
2.  **Setup environment variables**: Rename `.env.example` to `.env` and configure details.
3.  **Seed sample products** (Admin credential: `admin@example.com` / User: `john@example.com` | Password: `password123`):
    ```bash
    npm run seed
    ```
4.  **Run backend**:
    ```bash
    npm run dev
    ```
5.  **Launch frontend** in another terminal:
    ```bash
    cd ECommerce-Store/frontend
    npm install
    npm run dev
    ```
6.  Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## ✨ Project 2: Social Media App

A social workspace feed supporting image uploads (Base64), user profiles, like indicators, comments, and following/unfollowing relationships.

### ✨ Key Features
*   **User Profiles**: Add descriptions (biography) and pick user avatars.
*   **News Feed**: View timeline feeds displaying posts from self and followed accounts.
*   **Image Pickers**: Upload photos using client FileReader (read into Base64 strings).
*   **Likes & Comments**: Interactive liking toggles and comment lists.
*   **User Search**: Live search queries allowing you to find other user accounts to view profiles.

### 🚀 Getting Started (Social Media App)
1.  **Install backend dependencies**:
    ```bash
    cd Social-Media-App/backend
    npm install
    ```
2.  **Setup environments**: Set your MONGODB_URI database configuration in `.env` (default port is `5001`).
3.  **Seed mockup users & posts**:
    ```bash
    npm run seed
    ```
4.  **Start backend**:
    ```bash
    npm run dev
    ```
5.  **Start frontend**:
    ```bash
    cd Social-Media-App/frontend
    npm install
    npm run dev
    ```
6.  Open [http://localhost:3001](http://localhost:3001) in your browser.

---

## ⚡ Project 3: Project Management Tool

A collaborative workspace containing task boards divided into Kanban columns, assignment dropdowns, due date filters, and WebSocket-driven synchronization.

### ✨ Key Features
*   **Kanban Board**: Drag-and-drop task cards across To Do, In Progress, In Review, and Completed columns.
*   **Real-time Collaboration**: Sockets instantly synchronize task creation, description changes, comments, and drag movements to other team members in the same room.
*   **Invite Collaborators**: Project owners can add other members to help work on the project.
*   **Dashboard Analytics**: Visual bar graphs displaying task completion rates.

### 🚀 Getting Started (Project Management)
1.  **Install backend dependencies**:
    ```bash
    cd Project-Management-Tool/backend
    npm install
    ```
2.  **Setup environments**: Bind MONGODB_URI and JWT_SECRET keys in `.env` (running on port `5002`).
3.  **Seed test Kanban tasks**:
    ```bash
    npm run seed
    ```
4.  **Run backend**:
    ```bash
    npm run dev
    ```
5.  **Run frontend**:
    ```bash
    cd Project-Management-Tool/frontend
    npm install
    npm run dev
    ```
6.  Open [http://localhost:3002](http://localhost:3002) in your browser.

---

## 🧑‍💻 Creator Notes

*   **Clean Code Design**: Written using ES Module imports, Mongoose data modeling schemas, and responsive CSS (Tailwind UI component layouts).
*   **Inter-Port Isolation**: All 3 apps utilize distinct ports (`5000/3000`, `5001/3001`, and `5002/3002`) allowing all 3 full-stack systems to run simultaneously without address conflicts!
