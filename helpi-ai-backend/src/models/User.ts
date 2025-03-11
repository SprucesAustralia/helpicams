import { dbConnection } from "../config/connection";
import { UserInterface } from "../interface/UserInteface";
import { Model, Schema, Types } from "mongoose";

const UserSchema: Schema = new Schema(
  {
    name: { type: String, required: [true, "User name is mandatory"] },
    email: {
      type: String,
      unique: true,
      required: [true, "User email is mandatory"],
    },
    password: { type: String },
    phone_no: { type: String },
    account_no: {
      type: String,
      required: [true, "Account Number is mandatory"],
    },
    employee_id: { type: String },
    image: { type: String },
    role: { type: String },
    first_login: { type: Boolean, default: true },
    camera: { type: Types.ObjectId || String, ref: "cameras" },
    is_active: { type: Boolean, default: true },
    email_hash: { type: String },
    link_expire_on: { type: Date },
  },
  { timestamps: true, versionKey: false }
);

export const User: Model<UserInterface> = dbConnection.model<UserInterface>(
  "users",
  UserSchema
);
