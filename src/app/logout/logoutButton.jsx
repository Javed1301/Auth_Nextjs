"use client";
import { signOut } from "next-auth/react";
import axios from "axios";
import toast from "react-hot-toast";

export default function LogoutButton() {
  
  const handleLogout = async () => {
    try {
      // 1. Clear your Custom Manual JWT (for Email/Pass users)
      // This calls your existing /api/users/logout route
      await axios.get("/api/users/logout");
      
    } catch (error) {
      console.error("Manual logout failed (might be a Google user), continuing...", error);
    } finally {
      // 2. Clear NextAuth Session (for Google users) & Redirect
      // We put this in 'finally' so it runs even if step 1 fails
      await signOut({ callbackUrl: "/login" });
      toast.success("Logged out successfully");
    }
  };

  return (
    <button
      onClick={handleLogout}
      className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded transition-colors"
    >
      Logout
    </button>
  );
}