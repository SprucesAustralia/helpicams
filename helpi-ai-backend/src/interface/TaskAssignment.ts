import { Document, Types } from "mongoose";

export interface TaskAssignmentInterface extends Document {
  _id: Types.ObjectId | string;
  hotel: Types.ObjectId | string;
  assigned_date: Date;
  task: Types.ObjectId | string;
  area: Types.ObjectId | string;
  room_no: string | null;
  sub_area: string | null;
  user: Types.ObjectId | string;
  camera: Types.ObjectId | string;
  notes: string;
  start_time: Date;
  end_time: Date;
  sos: boolean;
  using_phone: boolean;
  connectivity_issue: boolean;
  replacements: boolean;
  special_cleaning: boolean;
  lost_found: boolean;
  maintenance: boolean;
  score: number;
}
