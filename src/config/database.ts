import mongoose from "mongoose";
import { env } from "./env.js";

export const connectDB = async (): Promise<void> => {
    try {
        await mongoose.connect(env.DATABASE_URL)
        console.log("MongoDB Connected")

    } catch(err) {
        console.error("MongoDB connection failed ", err)
        process.exit(1);
    }
}