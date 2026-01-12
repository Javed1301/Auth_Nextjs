import {connect} from "@/dbConfig/dbConfig";
import User from "@/models/userModel";
import { NextRequest,NextResponse } from "next/server";
import bcryptjs from "bcryptjs";

import { sendEmail } from "@/helpers/mailer";

connect()

export async function POST(request:NextRequest) {
    try{
        const reqBody = await request.json()
        const {username, email, password} = reqBody;

        // 1. Manual Validation (Since Mongoose won't do it anymore)
        if (!password || password.trim().length < 6) {
            return NextResponse.json({ error: "Password is required for email signup" }, { status: 400 });
        }
        console.log(reqBody);

        const user = await User.findOne({email});

        if(user){
            return NextResponse.json({error:"user already exist"},{status:400});
        }

        //hash passowrd
        const salt = await bcryptjs.genSalt(10);
        const hashPassword = await bcryptjs.hash(password,salt);

        const newUser = new User({
            username,
            email,
            password:hashPassword,
        })

        const savedUser = await newUser.save();
        //send verification email
        await sendEmail({
            email: savedUser.email,
            emailType: "VERIFY",
            userId: savedUser._id
        })

        return NextResponse.json({
            message:"User created successfully",
            success:true,
            savedUser,
        })

    } catch (error: unknown) {
        const errMsg = error instanceof Error ? error.message : "Internal server error";
        return NextResponse.json({ error: errMsg }, { status: 500 });
    }
}