import { model, Schema, type InferSchemaType } from "mongoose"

const refreshTokenSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    index: true,
    required: true
  },

  hashedToken: {
    type: String,
    required: true,
    unique: true
  },

  deviceId: {
    type: String,
    index: true,
    required: true
  },

  deviceName: String,

  ipAddress: String,

  userAgent: String,

  expiresAt: {
    type: Date,
    required: true
  },

  lastUsedAt: Date,

  revoked: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type RefreshToken = InferSchemaType<typeof refreshTokenSchema>

export const RefreshTokenModel = model('RefreshToken', refreshTokenSchema)