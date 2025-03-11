import { dbConnection } from "../config/connection";
import { TaskAssignmentInterface } from "../interface/TaskAssignment";
import { Model, Schema, Types } from "mongoose";

const TaskAssignmentSchema: Schema = new Schema(
  {
    hotel: {
      type: Types.ObjectId || String,
      ref: "hotels",
      required: [true, "Hotel for task is mandatory"],
    },
    assigned_date: { type: Date },
    task: {
      type: Types.ObjectId || String,
      ref: "tasks",
      required: [true, "Task is mandatory"],
    },
    area: {
      type: Types.ObjectId || String,
      ref: "areas",
    },
    room_no: { type: String },
    sub_area: { type: String },
    user: {
      type: Types.ObjectId || String,
      ref: "users",
    },
    camera: { type: Types.ObjectId || String, ref: "cameras" },
    notes: { type: String },
    start_time: { type: Date },
    end_time: { type: Date },
    sos: { type: Boolean, default: false },
    using_phone: { type: Boolean, default: false },
    connectivity_issue: { type: Boolean, default: false },
    replacements: { type: Boolean, default: false },
    special_cleaning: { type: Boolean, default: false },
    lost_found: { type: Boolean, default: false },
    maintenance: { type: Boolean, default: false },
    score: { type: Number },
  },
  { timestamps: true, versionKey: false }
);

export const TaskAssignment: Model<TaskAssignmentInterface> =
  dbConnection.model<TaskAssignmentInterface>(
    "task_assignments",
    TaskAssignmentSchema
  );
