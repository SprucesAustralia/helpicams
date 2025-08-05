import { Document, Types } from "mongoose";

export interface TaskRecognitionInterface extends Document {
  _id: Types.ObjectId | string;
  camera_id: Types.ObjectId | string;
  activity: string;
  object_detected: boolean;
}