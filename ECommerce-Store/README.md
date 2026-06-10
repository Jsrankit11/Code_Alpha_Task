# Premium MERN Full Stack E-Commerce Application

A state-of-the-art E-Commerce platform built with the MERN stack (MongoDB, Express, React, Node.js), featuring a minimalist, high-end Apple-inspired UI design, Amazon-inspired customer workflows, and responsive grids. 

The application is equipped with page transitions (Framer Motion), system-wide dark/light mode syncing, simulated payment gateways, administrative management dashboards, and a automated zero-installation offline database fallback.

---

## 📂 Project Architecture

```text
ECommerce-Store/
├── database/                # Schema blueprints & mock dataset configurations
│   ├── schemas.md           # Database data models design layout
│   └── seedData.json        # Unified mock products & profiles collection
│
├── backend/                 # Node.js API server (Express)
│   ├── config/              # Memory fallback DB and seed helper engines
│   ├── middleware/          # JWT authentication and Admin role locks
│   ├── models/              # Mongoose collection schemas (User, Product, Order)
│   ├── routes/              # Modular Router endpoints (Auth, Products, Orders)
│   └── server.js            # Node app entry point
│
└── frontend/                # Single Page App Client (Vite + React.js)
    ├── src/
    │   ├── components/      # UI components (Navbar, Footer, Skeletons, Breadcrumbs, Modals)
    │   ├── context/         # React state managers (Auth, Cart, Theme, Toast notifications)
    │   ├── pages/           # 14 distinct layout views
    │   └── services/        # Axios API wrapper configurations
    ├── tailwind.config.js   # Custom dark theme configuration
    └── vite.config.js       # HMR server configurations
```

---

## 🛠️ Technology Stack

### Frontend
*   **React.js (Vite)**: Lightweight single-page rendering.
*   **Tailwind CSS**: Clean borders, layout containers, and light/dark styling.
*   **Framer Motion**: Smooth page entry/exit transitions and hover micro-animations.
*   **Lucide React**: Clean icons.
*   **Axios**: Standard client for backend REST API calls.

### Backend
*   **Node.js & Express.js**: REST API server structure.
*   **JWT (JSON Web Tokens)**: Secure token authentication. Supports "Remember Me" toggle duration (30-day extended expiration vs. 1-day standard).
*   **Bcrypt.js**: High-security encryption hashes for user passwords.
*   **MongoDB & Mongoose**: Object Data Modeling.

---

## 🌟 Key Features

1.  **14 Core Page Views**: Complete shopping flow from product lookup to checkout, orders tracker, profile editor, contact portals, and administrator controls.
2.  **Aesthetic Design System**: Minimalist thin borders, glassmorphic headers/buttons, emerald-green highlights, and full support for Dark/Light Mode.
3.  **Built-In Toast Alerts**: Custom context-driven pop-up alert stack (Success, Info, Error) without third-party package dependencies.
4.  **Automatic DB Fallback**: The backend connects to your local MongoDB server automatically. If offline or unreachable, it spins up an automated in-memory MongoDB server (`mongodb-memory-server`) and automatically seeds all collections from `database/seedData.json`.

---

## 📝 Seeding Credentials

The fallback database is pre-populated with these default accounts (Password: `password123`):

*   **Standard Customer**: `john@example.com`
*   **System Administrator**: `admin@example.com`

---

## 🚀 Setup & Launch Instructions

### Prerequisites
*   [Node.js](https://nodejs.org/) (v16.x or higher recommended)
*   [npm](https://www.npmjs.com/) (v8.x or higher)

### Installation

1.  **Backend Dependencies**:
    ```bash
    cd backend
    npm install
    ```
2.  **Frontend Dependencies**:
    ```bash
    cd ../frontend
    npm install
    ```

### Running the Application

1.  **Start the Backend API Server (Port 5000)**:
    ```bash
    cd backend
    npm run dev
    ```
    *(Note: If local MongoDB on port 27017 is down, the server will automatically launch the in-memory DB and seed it).*

2.  **Start the Frontend Dev Server (Port 3000)**:
    ```bash
    cd ../frontend
    npm run dev
    ```

3.  Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🛡️ License

Created as part of the Full Stack Development Internship program submission.
