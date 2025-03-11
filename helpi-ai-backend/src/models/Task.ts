import { dbConnection } from "../config/connection";
import { TaskInterface } from "../interface/TaskInterface";
import { Model, Schema, Types } from "mongoose";

const TaskSchema: Schema = new Schema(
  {
    hotel: {
      type: Types.ObjectId || String,
      ref: "hotels",
      required: [true, "Hotel for task is mandatory"],
    },
    area: {
      type: Types.ObjectId || String,
      ref: "areas",
      required: [true, "Hotel area for task is mandatory"],
    },
    task: {
      type: String,
      required: [true, "Task is mandatory"],
    },
    is_active: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false }
);

export const Task: Model<TaskInterface> = dbConnection.model<TaskInterface>(
  "tasks",
  TaskSchema
);
