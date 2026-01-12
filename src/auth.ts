import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import GitHub from "next-auth/providers/github";
import { connect } from "@/dbConfig/dbConfig";
import User from "@/models/userModel";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID,
      clientSecret: process.env.AUTH_GITHUB_SECRET,
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" || account?.provider === "github") {
        try {
          await connect();
          
          // Check if user already exists
          const existingUser = await User.findOne({ email: user.email });
          
          if (!existingUser) {
            // Create a new user in MongoDB
            const newUser = new User({
              email: user.email,
              username: user.name 
                        ? user.name.split(" ").join("").toLowerCase() + Math.floor(Math.random() * 10000)
                        : "user" + Math.floor(Math.random() * 10000),
              isVerified: true, // Social accounts are already verified
              isAdmin: false,
              provider: account.provider, 
            });
            await newUser.save();
          }
          return true;
        } catch (err) {
          console.log("Error saving user from social login:", err);
          return false;
        }
      }
      return true; // Allow other login types
    },
    async session({ session }) {
        // Optional: Add the MongoDB ID to the session so you can use it in your app
        try {
            await connect();
            const dbUser = await User.findOne({ email: session.user.email });
            if (dbUser) {
                session.user.id = dbUser._id.toString();
            }
        } catch (error) {
            console.error("Session error:", error);
        }
        return session;
    }
  },
});