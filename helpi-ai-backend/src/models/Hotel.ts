import { dbConnection } from "../config/connection";
import { HotelInterface } from "../interface/HotelInterface";
import { Model, Schema } from "mongoose";

const HotelSchema: Schema = new Schema(
  {
    name: { type: String, required: [true, "Hotel name is mandatory"] },
    address: { type: String, required: [true, "Hotel address is mandatory"] },
    phone_no_primary: {
      type: String,
      required: [true, "Hotel primary number is mandatory"],
    },
    phone_no_secondary: { type: String },
    email_primary: {
      type: String,
      required: [true, "Hotel primary email is mandatory"],
    },
    email_secondary: { type: String },
    lat: { type: String },
    lng: { type: String },
    is_active: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false }
);

export const Hotel: Model<HotelInterface> = dbConnection.model<HotelInterface>(
  "hotels",
  HotelSchema
);
