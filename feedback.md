Moving your custom Email/Password login into NextAuth is the professional standard. It simplifies your app significantly because **NextAuth becomes the single "Source of Truth"** for everyone.

Here is the complete guide to migrating from your "Hybrid" setup to a **Unified NextAuth Setup**.

### Step 1: Update your `auth.ts` (The Brain)

You need to add the `Credentials` provider. This is where you move the logic that was previously inside your `/api/users/login` route.

You also need to add **Callbacks**. By default, NextAuth only stores Name, Email, and Image. We need to manually tell it to remember the User ID, Username, and Admin status.

**File:** `src/auth.ts`

```typescript
import NextAuth from "next-auth"
import Google from "next-auth/providers/google"
import GitHub from "next-auth/providers/github"
import Credentials from "next-auth/providers/credentials" // <--- 1. Import this
import { connect } from "@/dbConfig/dbConfig"
import User from "@/models/userModel"
import bcrypt from "bcryptjs"

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      allowDangerousEmailAccountLinking: true, 
    }),
    GitHub({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      allowDangerousEmailAccountLinking: true,
    }),
    // 2. Add the Credentials Provider
    Credentials({
      id: "credentials",
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials: any) {
        // A. Connect to DB
        await connect();

        try {
          // B. Find user
          const user = await User.findOne({ email: credentials.email });
          
          if (!user) {
            throw new Error("No user found with this email");
          }

          // C. Check if password exists (handling Google accounts trying to login via password)
          if (!user.password) {
             throw new Error("Please login via Google/GitHub");
          }

          // D. Verify Password
          const isPasswordCorrect = await bcrypt.compare(credentials.password, user.password);

          if (!isPasswordCorrect) {
            throw new Error("Incorrect password");
          }

          // E. Return the user object (This gets passed to the JWT callback)
          return user;

        } catch (err: any) {
          throw new Error(err.message);
        }
      }
    })
  ],
  
  // 3. Configure Callbacks to save extra data (ID, Username, Admin)
  callbacks: {
    async jwt({ token, user }: any) {
      // This runs when they first login. 'user' is the object returned from authorize() above.
      if (user) {
        token._id = user._id;
        token.username = user.username;
        token.isAdmin = user.isAdmin;
      }
      return token;
    },
    async session({ session, token }: any) {
      // This runs whenever you call auth() or useSession()
      if (token) {
        session.user._id = token._id;
        session.user.username = token.username;
        session.user.isAdmin = token.isAdmin;
      }
      return session;
    },
  },
  
  // 4. Custom Pages (Optional: Redirects strictly to your login page)
  pages: {
    signIn: '/login',
  },
  
  session: {
    strategy: "jwt",
  },
})

```

---

### Step 2: Update your Login Page (`login/page.tsx`)

You no longer need `axios`. Instead, use the `signIn` function from `next-auth/react`.

**File:** `src/app/login/page.tsx`

```tsx
"use client";
import React, { useState } from "react";
import { signIn } from "next-auth/react"; // <--- Import this
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState({ email: "", password: "" });

  const onLogin = async (e: any) => {
    e.preventDefault();
    try {
      setLoading(true);
      
      // NEXTAUTH LOGIN
      const result = await signIn("credentials", {
        redirect: false, // Prevent auto-redirect so we can show toast
        email: user.email,
        password: user.password,
      });

      if (result?.error) {
        toast.error(result.error);
        setLoading(false);
      } else {
        toast.success("Login successful");
        router.push("/profile"); // Redirect manually
      }
      
    } catch (error: any) {
      toast.error("Login failed");
      setLoading(false);
    }
  };
  
  // ... rest of your JSX (inputs and buttons) remains the same

```

---

### Step 3: What about Signup?

**Do NOT change Signup.**

NextAuth handles *Authentication* (logging in), not *Registration* (creating users). You still need your custom `/api/users/signup` route to:

1. Accept email/password.
2. Hash the password with bcrypt.
3. Save to MongoDB.

Once the user is saved via your signup route, they can immediately use the Login form (Step 2) to sign in.

---

### Step 4: Clean Up (Delete Old Code)

Once this works, you can delete the "Hybrid" clutter:

1. **DELETE:** `src/app/api/users/login/` (The folder and route).
2. **DELETE:** `src/app/api/users/logout/` (NextAuth handles logout now).
3. **DELETE:** `src/helpers/getDataFromToken.ts` (You don't need manual tokens anymore).
4. **UPDATE:** Your Profile Page API (`/api/users/me`).
* You can remove the `getDataFromToken` fallback logic. Just rely 100% on `auth()`.



### Summary of Benefits

1. **One Cookie:** Only the `__Secure-next-auth.session-token` cookie exists. No more custom tokens.
2. **One API Check:** Every protected route just checks `await auth()`.
3. **Unified Logout:** Clicking `signOut()` wipes the session for everyone, whether they used Google or Password.