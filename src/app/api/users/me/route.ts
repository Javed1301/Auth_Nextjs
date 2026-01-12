import { NextResponse, NextRequest } from "next/server";
import User from "@/models/userModel";
import { connect } from "@/dbConfig/dbConfig";
import { auth } from "@/auth"; // NextAuth v5
import { getDataFromToken } from "@/helpers/getDataFromToken"; // Your manual helper

connect();

export async function GET(request: NextRequest) {
    try {
        let user = null;

        // ---------------------------------------------------------
        // STRATEGY 1: Check for NextAuth Session (Google Users)
        // ---------------------------------------------------------
        const session = await auth();

        if (session?.user?.email) {
            // If we have a session, find user by EMAIL
            user = await User.findOne({ email: session.user.email }).select("-password");
        }

        // ---------------------------------------------------------
        // STRATEGY 2: Check for Custom Token (Email/Pass Users)
        // ---------------------------------------------------------
        // Only run this if we didn't find a Google user yet
        if (!user) {
            try {
                // This helper usually throws an error if no token is found,
                // so we wrap it in a try-catch to prevent crashing.
                const userId = await getDataFromToken(request);
                
                if (userId) {
                    // If we have a token ID, find user by ID
                    user = await User.findOne({ _id: userId }).select("-password");
                }
            } catch (error) {
                // Ignore error: It just means there is no custom token.
                // We continue to see if 'user' was found or not.
            }
        }

        // ---------------------------------------------------------
        // FINAL CHECK: Did we find anyone?
        // ---------------------------------------------------------
        if (!user) {
            return NextResponse.json({ error: "Not authorized" }, { status: 401 });
        }

        // Return the unified data structure
        return NextResponse.json({
            message: "User found",
            data: {
                _id: user._id,
                username: user.username,
                email: user.email,
                isAdmin: user.isAdmin,
                isVerified: user.isVerified
            }
        });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 400 });
    }
}