import { dbConnection } from "../config/connection";
import { Model, Schema, Types } from "mongoose";
import { RoomRecognitionInterface } from "../interface/RoomRecognitionInterface";

const RoomRecognitionSchema: Schema = new Schema(
  {
    user_id: {
      type: Types.ObjectId || String,
      ref: "users",
      required: [true, "User ID for room is mandatory"],
    },
    camera_id: {
      type: Types.ObjectId || String,
      ref: "cameras",
      required: [true, "Camera ID for room is mandatory"],
    },
    room_number: { type: String },
    object_detected: { type: Boolean, default: false },
  },
  { timestamps: true, versionKey: false }
);

export const RoomRecognition: Model<RoomRecognitionInterface> =
  dbConnection.model<RoomRecognitionInterface>(
    "room_recognition",
    RoomRecognitionSchema
  );
