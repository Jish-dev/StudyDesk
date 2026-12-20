import mongoose, { Schema } from "mongoose";
const UserSchema = new Schema(
  {
    paperAccess: { type: Boolean, default: false },
    planStart: { type: String, required: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      unique: true,
    },
    passwordHash: { type: String, required: true, select: false },
    tokenVersion: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);
export const User = mongoose.model("User", UserSchema);
