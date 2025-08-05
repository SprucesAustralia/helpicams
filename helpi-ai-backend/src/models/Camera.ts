import { CameraInterface } from "../interface/CameraInterface";
import { Model, Schema, Types } from "mongoose";
import { dbConnection } from "../config/connection";

const CameraSchema: Schema = new Schema(
  {
    name: { type: String },
    camera_unique_id: {
      type: String,
      required: [true, "Camera identification is mandatory"],
    },
    channel_name: { type: String },
    device_id: { type: String },
    device_name: { type: String },
    device_manufacturer: { type: String },
    device_model: { type: String },
    device_type: { type: String },
    serial_no: {
      type: String,
      required: [true, "Camera Serial number is mandatory"],
    },
    arn: { type: String },
    hotel: {
      type: Types.ObjectId || String,
      ref: "hotels",
      required: [true, "Hotel for camera is mandatory"],
    },
    is_active: { type: Boolean, default: true },
    sos: { type: Boolean, default: false },
    status: { type: String },
    detecting: { type: Boolean, default: false },
  },
  { timestamps: true, versionKey: false }
);

export const Camera: Model<CameraInterface> =
  dbConnection.model<CameraInterface>("cameras", CameraSchema);
