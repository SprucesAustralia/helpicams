import { dbConnection } from "../config/connection";
import { AreaInterface } from "../interface/AreaInterface";
import { Model, Schema, Types } from "mongoose";

const AreaSchema: Schema = new Schema(
  {
    area: { type: String, required: [true, "Area name is mandatory"] },
    description: { type: String },
    image: { type: String },
    hotel: {
      type: Types.ObjectId || String,
      ref: "hotels",
      required: [true, "Hotel for room is mandatory"],
    },
    is_active: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false }
);

export const Area: Model<AreaInterface> = dbConnection.model<AreaInterface>(
  "areas",
  AreaSchema
);
