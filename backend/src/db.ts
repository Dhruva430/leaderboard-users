import mongoose from "mongoose";
import config from "./config";

mongoose.connect(config.MONGO_URI);

export interface IUser {
  _id: mongoose.Types.ObjectId;
  name: string;
  rewards: number;
  createdAt: Date;
  updatedAt: Date | null;
}

export const User = mongoose.model<IUser>(
  "User",
  new mongoose.Schema({
    name: { type: String, required: true },
    rewards: { type: Number, required: true, default: 0 },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: null },
  }),
);

export const ClaimHistory = mongoose.model(
  "ClaimHistory",
  new mongoose.Schema({
    user: { type: mongoose.Types.ObjectId, required: true, ref: "User" },
    rewards: { type: Number, required: true },
    claimedAt: { type: Date, default: Date.now },
  }),
);
