import { model, Schema, type InferSchemaType } from "mongoose";

const userSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        trim: true
    },

    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user',
        required: true,
    },

    hashedPassword: {
        type: String,
        required: true,
        trim: true
    }
})

export type User = InferSchemaType<typeof userSchema>

export const UserModel = model('User', userSchema)