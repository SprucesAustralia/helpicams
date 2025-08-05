import { dbConnection } from "../config/connection";
import { Model, Schema, Types } from "mongoose";
import { TaskRecognitionInterface } from "../interface/TaskRecognitionInterface";

const TaskRecognitionSchema: Schema = new Schema(
  {
    unique_id: { type: String, required: [true, "Unique ID is mandatory"] },
    camera_id: { type: Types.ObjectId || String,
      ref: "camera",
      required: [true, "Camera ID for room is mandatory"] },
    activity: {type: String},
    object_detected: { type: Boolean, default: false },
  },
  { timestamps: true, versionKey: false }
);

export const TaskRecognition: Model<TaskRecognitionInterface> = dbConnection.model<TaskRecognitionInterface>(
  "task_recognition",
  TaskRecognitionSchema
);