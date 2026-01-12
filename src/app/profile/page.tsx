"use client";
import axios from "axios";
import Link from "next/link";
import React, { useState } from "react";
import toast from "react-hot-toast";
import LogoutButton from "@/app/logout/logoutButton"; // Adjust path if needed

// Define a type for your user data to avoid TypeScript errors
type UserData = {
    _id: string;
    username: string;
    email: string;
} | null;

export default function ProfilePage() { // <--- REMOVED "async" here
    const [data, setData] = useState<UserData>(null);

    const getUserData = async () => {
        try {
            const res = await axios.get("/api/users/me");
            console.log("API Response:", res.data); // Debugging
            
            // Depending on your API structure (check your route.ts):
            // If you used my last code: res.data.data
            // If you used your old code: res.data.user
            setData(res.data.data || res.data.user); 
            
            toast.success("User data loaded!");
        } catch (error: any) {
            console.log(error.message);
            toast.error("Failed to fetch data");
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
            <div className="bg-gray-900 shadow-2xl rounded-2xl p-8 w-full max-w-md flex flex-col items-center border border-gray-700">
                
                {/* Avatar */}
                <div className="w-24 h-24 rounded-full bg-gray-800 flex items-center justify-center mb-4 border-4 border-gray-700">
                    <span className="text-4xl text-blue-400 font-bold">👤</span>
                </div>

                {/* Profile Heading */}
                <h2 className="text-2xl font-bold mb-2 text-white">Profile</h2>
                <p className="text-gray-400 mb-6">Welcome to your profile page!</p>

                {/* User Info Section */}
                <div className="w-full bg-gray-800 rounded-lg p-4 mb-6 border border-gray-700 space-y-3">
                    
                    {/* Username */}
                    <div>
                        <h3 className="text-xs uppercase tracking-wider text-blue-400 font-semibold">Username</h3>
                        <p className="text-gray-200 text-lg">
                            {data ? data.username : "---"}
                        </p>
                    </div>

                    {/* Email */}
                    <div>
                        <h3 className="text-xs uppercase tracking-wider text-blue-400 font-semibold">Email</h3>
                        <p className="text-gray-200 text-lg break-all">
                            {data ? data.email : "---"}
                        </p>
                    </div>

                    {/* ID */}
                    <div>
                         <h3 className="text-xs uppercase tracking-wider text-gray-500 font-semibold">User ID</h3>
                         <p className="text-gray-500 text-sm break-all">
                            {data ? <Link href={`/profile/${data._id}`} className="hover:text-blue-400">{data._id}</Link> : "---"}
                         </p>
                    </div>
                </div>

                {/* Buttons */}
                <div className="flex gap-4 w-full">
                    <button
                        onClick={getUserData}
                        className="flex-1 cursor-pointer transition-all bg-blue-600 text-white px-6 py-2 rounded-lg
                        border-blue-700 border-b-[4px] hover:brightness-110 hover:-translate-y-[1px] hover:border-b-[6px]
                        active:border-b-[2px] active:brightness-90 active:translate-y-[2px]"
                    >
                        Get Details
                    </button>
                    
                    {/* Replaced the manual logout logic with your component */}
                    <LogoutButton />
                </div>

                {/* Back to Home */}
                <Link href="/" className="mt-6 text-blue-400 hover:underline hover:text-blue-300">
                    ← Back to Home
                </Link>
            </div>
        </div>
    )
}