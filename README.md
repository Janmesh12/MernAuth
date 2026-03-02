# MERN Authentication System

A complete MERN stack (MongoDB, Express, React, Node.js) application featuring secure user registration, login, email verification, and password reset functionalities.

## Table of Contents

- [Features](#features)
- [Architecture Overview](#architecture-overview)
- [Project Structure](#project-structure)
- [Setup & Installation](#setup--installation)
- [Environment Variables](#environment-variables)

## Features

- **Secure Registration & Login**: Features double-hashing: Client-side SHA-256 via `crypto-js` to obfuscate passwords in the network payload, followed by robust `bcryptjs` hashing in the backend before MongoDB storage.
- **HTTP-Only Cookies**: JWTs are stored in HTTP-only cookies to prevent XSS (Cross-Site Scripting) attacks.
- **Email Verification**: Sends a 6-digit OTP to verify user email addresses upon registration using `nodemailer`.
- **Password Reset**: Secure forgot-password flow with expiring OTPs.
- **Global State Management**: Uses React Context API to manage the logged-in state across the frontend.
- **Modern UI**: Styled using Tailwind CSS.

## Architecture Overview

### 1. Database (MongoDB)

The backend utilizes three distinct MongoDB collections:

- **`users`** (`models/userModel.js`): Stores user credentials and profile details.
- **`otps`** (`models/otpModel.js`): A dedicated collection for ephemeral verification and reset codes with strict expiration timestamps.
- **`activity_logs`** (`models/activityLogModel.js`): Automatically tracks `signup`, `login`, and `logout` actions with timestamps for auditing.

### 2. Backend Authentication Logic

The Express server (`controllers/authController.js`) handles:

- Generating a JWT securely signed by the server's secret.
- Replying with the JWT inside an HTTP-only cookie, so client-side JavaScript cannot read it.
- Generating randomized 6-digit OTPs and dispatching them via email.

### 3. Route Protection

Protected API routes are guarded by `middleware/userAuth.js`. This middleware checks incoming requests for the `token` cookie, verifies it using `jwt.verify()`, and extracts the `userId` before allowing the request to proceed.

### 4. Frontend State

The React application (`client/src/context/AppContext.jsx`) uses `axios` with `withCredentials = true`. This ensures the browser automatically attaches the HTTP-only JWT cookie whenever the frontend talks to the backend, enabling seamless, secure API requests.

## Project Structure

```
MernAuth/
├── client/                 # React Frontend (Vite)
│   ├── src/
│   │   ├── assets/         # Images, icons
│   │   ├── components/     # Reusable UI components (Navbar, Header)
│   │   ├── context/        # AppContext for global state
│   │   ├── pages/          # React Router pages (Home, Login, EmailVerify, ResetPassword)
│   │   ├── App.jsx         # Routing configuration
│   │   └── main.jsx        # React entry point
│   ├── package.json
│   └── vite.config.js
│
└── server/                 # Express/Node JS Backend
    ├── config/             # DB & Email Configuration
    ├── controllers/        # Business logic (authController, userController)
    ├── middleware/         # Security middleware (userAuth)
    ├── models/             # Mongoose schemas (userModel)
    ├── routes/             # API routes definition
    ├── server.js           # Server entry point
    └── package.json
```

## Setup & Installation

**Prerequisites:**

- Node.js installed on your machine.
- A MongoDB instance (local or Atlas).
- An SMTP server or Email service (e.g., Gmail App Password, SendGrid) to send OTPs.

1. **Clone the repository:**

   ```bash
   git clone <repository-url>
   cd MernAuth
   ```

2. **Setup the Backend:**

   ```bash
   cd server
   npm install
   # Create a .env file (see Environment Variables section)
   npm run dev
   ```

3. **Setup the Frontend:**
   ```bash
   cd ../client
   npm install
   npm run dev
   ```

## Environment Variables

### Backend (`server/.env`)

Create a `.env` file in the `server` directory and add the following:

```env
# Port for the Express server
PORT=5000

# MongoDB Connection String
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/your-db-name

# JSON Web Token Secret (Make this a long, random string)
JWT_SECRET=your_super_secret_jwt_key

# Nodemailer / Email Configuration
SENDER_EMAIL=your-app-email@gmail.com
SMTP_USER=your-app-email@gmail.com
SMTP_PASSWORD=your-app-password
```

### Frontend (`client/.env`)

Create a `.env` file in the `client` directory:

```env
# The URL where your backend is running
VITE_BACKEND_URL=http://localhost:5000
```
