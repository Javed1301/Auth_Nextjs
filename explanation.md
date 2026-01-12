Here is a comprehensive **README.md** file for your project. You can copy this directly into your repository.

Below the README, I have also answered your question about the **"Better Way"** to implement this architecture.

---

# 🛠️ ToolVerse - SaaS Platform with Hybrid Authentication

ToolVerse is a modern SaaS application built with **Next.js 14 (App Router)**, featuring a robust **Hybrid Authentication System** that supports both OAuth (Google/GitHub) and custom Credential-based login (Email/Password).

## 🚀 Features

### 🔐 Authentication & Security

* **Hybrid Auth Architecture:**
* **OAuth:** Seamless login via **Google** and **GitHub** using *NextAuth v5*.
* **Credentials:** Custom JWT-based Email/Password authentication for users who prefer standard signup.
* **Unified Profile:** A single `/api/users/me` endpoint that resolves user identity regardless of the login method.


* **Security Best Practices:**
* Passwords are hashed using `bcryptjs`.
* JWTs are stored in HTTP-only cookies to prevent XSS attacks.
* Protected API routes ensuring only authenticated users access data.


* **User Management:**
* Flexible Mongoose Schema supporting password-less (Social) and password-based users.
* Admin flag support (`isAdmin`) in the database schema.



### 👤 User Experience

* **Responsive Profile Page:** Displays dynamic user data (Avatar, Username, Email, ID).
* **Interactive UI:** Built with **Tailwind CSS** for a modern, dark-themed aesthetic.
* **Real-time Feedback:** Uses `react-hot-toast` for instant success/error notifications.
* **Smart Logout:** A dual-action logout system that clears both NextAuth sessions and custom JWT cookies simultaneously.

### 🛠️ Tech Stack

* **Frontend:** Next.js 14, React, Tailwind CSS
* **Backend:** Next.js API Routes (Serverless)
* **Database:** MongoDB (via Mongoose)
* **Auth:** NextAuth.js (v5), Custom JWT, Bcrypt
* **Utilities:** Axios, React Hot Toast

---

## 📂 Project Structure Overview

```bash
src/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/  # NextAuth "Brain" (Google/GitHub logic)
│   │   ├── users/
│   │   │   ├── login/           # Custom Email/Pass Login
│   │   │   ├── signup/          # Custom Email/Pass Registration
│   │   │   ├── logout/          # Clears Custom JWT Cookie
│   │   │   └── me/              # The "Universal Adapter" (fetches user data)
│   ├── login/                   # Login Page UI
│   ├── signup/                  # Signup Page UI
│   ├── profile/                 # Protected User Profile Page
│   └── page.tsx                 # Landing Page
├── components/
│   └── LogoutButton.tsx         # Client component for handling hybrid logout
├── dbConfig/                    # MongoDB Connection logic
├── helpers/                     # JWT extraction utilities
├── models/                      # Mongoose User Schema
└── auth.ts                      # NextAuth v5 Configuration

```

---

## 🧠 The Hybrid Authentication System

This project solves the complexity of supporting two different login methods side-by-side.

### 1. The Challenge

* **Google/GitHub Users** have a session managed by NextAuth.
* **Email Users** have a custom JWT token cookie managed by our backend.

### 2. The Solution: "Universal Adapter"

The API route `/api/users/me` acts as a smart bridge. It checks for a NextAuth session first; if none exists, it falls back to validating the custom JWT token.

**Logic Flow (`/api/users/me`):**

1. **Check NextAuth:** Call `auth()`. Is there a Google/GitHub session?
* *Yes:* Fetch user by Email. Return Data.


2. **Check Custom Token:** Call `getDataFromToken()`. Is there a valid JWT?
* *Yes:* Fetch user by ID. Return Data.


3. **Fallback:** Return `401 Unauthorized`.

### 3. The Database Schema

We use a flexible Mongoose schema to accommodate both types of users:

* `password`: Set to `required: false` to allow OAuth users to sign up without one.
* `provider`: Tracks if a user is "google", "github", or "credentials".
* `unique: true`: Enforced on Email and Username.

---

## ⚙️ Setup & Installation

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/toolverse.git
cd toolverse
npm install

```

### 2. Environment Variables

Create a `.env` file in the root directory and add the following keys:

```env
# Database
MONGO_URI=your_mongodb_connection_string

# Base URL (Change to domain in production)
DOMAIN=http://localhost:3000

# Custom Auth Secrets
TOKEN_SECRET=your_super_long_random_secret_string

# NextAuth Secrets
AUTH_SECRET=run_npx_auth_secret_to_generate_this

# OAuth Providers
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret

```

### 3. Run the Development Server

```bash
npm run dev

```

Open [http://localhost:3000](https://www.google.com/search?q=http://localhost:3000) to see the app.

---

## 📖 Key API Endpoints

| Endpoint | Method | Description |
| --- | --- | --- |
| `/api/users/signup` | POST | Registers a new user with Email/Password. Hashes password. |
| `/api/users/login` | POST | Validates credentials and issues a JWT cookie (expires in 1 day). |
| `/api/users/logout` | GET | Clears the custom JWT cookie. |
| `/api/users/me` | GET | **Protected.** Returns user profile (`_id`, `username`, `email`) for *both* Auth types. |
| `/api/auth/*` | ALL | Handled by NextAuth for Google/GitHub callbacks. |

---

## 🔮 Future Improvements (Roadmap)

1. **Migrate to Full NextAuth:**
* Currently, we manage Email/Password manually. Moving this to `CredentialsProvider` within NextAuth would unify the session management completely, removing the need for the "Hybrid" checks.


2. **Email Verification:**
* Implement the `sendEmail` utility to verify users via Nodemailer before allowing login.


3. **Forgot Password Flow:**
* Create the UI and API logic to send reset tokens to users.



---

### Author

**Javed** - Full Stack Developer

---

### 💡 Is there a better way to implement this?

You asked if there is a "better" way than the Hybrid structure we built. The answer is **yes**.

While your current approach is excellent for *learning* (because you manually built JWT handling, cookies, and protection middleware), it introduces extra code to maintain (two login flows, two logout flows, dual checks in API).

**The Standard "Production" Approach:**
The industry standard is to move your Email/Password logic **inside NextAuth** using the `CredentialsProvider`.

**Why is it better?**

1. **One Session to Rule Them All:** NextAuth handles the session for *everyone* (Google, GitHub, AND Email users). You don't need a separate custom JWT cookie.
2. **Cleaner API Routes:** You no longer need to check `getDataFromToken` + `auth()`. You ONLY check `auth()`.
3. **Unified Logout:** `signOut()` works for everyone instantly. No need for the "Double Logout" button.

**How to switch (in the future):**
You would simply take your logic from `/api/users/login` (the bcrypt comparison) and paste it into the `authorize()` function inside your `auth.ts` file.

**Next Step:**
Would you like me to guide you on deploying this to Vercel now, or are you ready to start building the actual features of "ToolVerse"?