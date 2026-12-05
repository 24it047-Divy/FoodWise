# FoodWise — Setup and Run Guide

FoodWise is a full-stack MERN application (React + Node.js/Express + MongoDB) for smart household food inventory and expiry management.

---

## Architecture Overview

- **Frontend**: React 18 + Vite (Runs on port `3000`)
- **Backend**: Express REST API (Runs on port `5000`)
- **Database**: MongoDB (`mongodb://localhost:27017/foodwise`)

---

## Prerequisites

1. **Node.js**: Installed (`node -v` >= 18)
2. **MongoDB**: Installed and running locally (as a Windows service) or a remote MongoDB Atlas connection string configured in `backend/.env`.

---

## How to Run

Open **two separate terminal windows** (one for backend, one for frontend):

### 1. Start the Backend API (Terminal 1)

```powershell
cd backend
npm.cmd run dev
```
*(Alternatively: `node server.js` or `npm run dev`)*

Output should show:
```
FoodWise Server listening on port 5000
MongoDB Connected: localhost
```

### 2. Start the Frontend React App (Terminal 2)

```powershell
cd frontend
npm.cmd run dev
```
*(Alternatively: `npm run dev`)*

Output should show:
```
  VITE v5.x.x  ready in ... ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

### 3. Open in Browser

Navigate to:
```
http://localhost:3000
```

---

## Windows PowerShell Note (`npm.ps1` error)

If Windows PowerShell throws:
> `File ... npm.ps1 cannot be loaded because running scripts is disabled on this system`

Use either of these quick fixes:
1. Use `npm.cmd` instead of `npm` (e.g. `npm.cmd run dev`).
2. Or allow scripts for the current terminal session:
   ```powershell
   Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
   ```

---

## Environment Variables

The backend configuration is located in `backend/.env`:
```env
MONGO_URI=mongodb://localhost:27017/foodwise
JWT_SECRET=foodwise_jwt_secret_key_12345
PORT=5000
```
