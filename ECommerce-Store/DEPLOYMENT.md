# Deployment Guide - Premium E-Commerce Store

This guide details the process of preparing, compiling, and deploying the Full Stack E-Commerce platform to cloud hosting platforms.

---

## 🛠️ Environment Variables Configuration

Before deploying, configure your server and client environment parameters.

### Backend Configurations (`backend/.env`)

Create a `.env` file in the `backend/` folder:

```ini
PORT=5000
NODE_ENV=production
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/alphashop?retryWrites=true&w=majority
JWT_SECRET=super_secure_jwt_secret_token_12345!
```

*   `PORT`: The port the backend server listens to.
*   `NODE_ENV`: Set to `production` in staging/live environments.
*   `MONGO_URI`: Your MongoDB connection string. If omitted, the system falls back to an in-memory database instance (ideal for offline tests but not recommended for persistent production data).
*   `JWT_SECRET`: A secure random cryptographic string used to sign user authorization tokens.

### Frontend Configurations (`frontend/.env`)

Create a `.env` file in the `frontend/` folder:

```ini
VITE_API_URL=https://api.yourdomain.com
```

*   `VITE_API_URL`: The fully-qualified URL pointing to the deployed backend server (e.g., hosted on Render or Railway). If unset, Axios defaults to calling `http://localhost:5000`.

---

## 🚀 Compiling the Production Build

To build the static React assets for distribution:

1.  Navigate to the `frontend` directory:
    ```bash
    cd frontend
    ```
2.  Install dependencies and compile:
    ```bash
    npm install
    npm run build
    ```
    This generates a optimized bundle inside the `frontend/dist/` directory. These static files can be served directly from the backend or hosted independently on static web hosts.

---

## 🌐 Deploying to Hosting Platforms

### 1. Unified Single-Server Deployment (Render / Heroku)

You can serve the static frontend bundle directly from Express by pointing Express to host the `dist` folder:

Add this to `backend/server.js` (uncomment or add if deploying combined):
```javascript
import path from 'path';
const __dirname = path.resolve();

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/dist')));
  app.get('*', (req, res) =>
    res.sendFile(path.resolve(__dirname, '../frontend', 'dist', 'index.html'))
  );
}
```

Deploy the entire repository, pointing the Build Command to run in the root:
*   **Build Command**: `npm install && npm run build --prefix frontend && npm install --prefix backend`
*   **Start Command**: `npm start --prefix backend`

### 2. Disjointed Deployments (Recommended)

#### Frontend (Vercel / Netlify)
*   **Build Command**: `npm run build`
*   **Output Directory**: `dist`
*   **Framework Preset**: `Vite`
*   **Environment Variables**: Set `VITE_API_URL` to point to your live Express endpoint.

#### Backend (Render / Railway)
*   **Root Directory**: `backend`
*   **Build Command**: `npm install`
*   **Start Command**: `node server.js` (or `npm start`)
*   **Environment Variables**: Bind `MONGO_URI`, `JWT_SECRET`, and `PORT`.

---

## 💾 Database Migration & Production Seeding

To connect to a live MongoDB Atlas database:

1.  Create an account and cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2.  Configure Network Access (allow IP `0.0.0.0/0` for cloud server compatibility).
3.  Copy the connection string and set it in your backend's `.env` configuration file under the key `MONGO_URI`.
4.  On first connection, if the database is empty, the database seeder will automatically run on backend startup, generating default product items and accounts.
