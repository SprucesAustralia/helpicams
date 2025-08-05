import { Document, Types } from "mongoose";

export interface RoomRecognitionInterface extends Document {
  _id: Types.ObjectId | string;
  camera_id: Types.ObjectId | string;
  room: string;
  object_detected: boolean;
}