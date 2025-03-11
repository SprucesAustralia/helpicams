import { dbConnection } from "../config/connection";
import { UserHotelInterface } from "../interface/UserHotelInterface";
import { Model, Schema, Types } from "mongoose";

const UserHotelSchema: Schema = new Schema(
  {
    hotel: {
      type: Types.ObjectId || String,
      ref: "hotels",
      required: [true, "Hotel for room is mandatory"],
    },
    user: {
      type: Types.ObjectId || String,
      ref: "users",
      required: [true, "User is mandatory"],
    },
  },
  { timestamps: true, versionKey: false }
);

export const UserHotel: Model<UserHotelInterface> =
  dbConnection.model<UserHotelInterface>("user_hotels", UserHotelSchema);
