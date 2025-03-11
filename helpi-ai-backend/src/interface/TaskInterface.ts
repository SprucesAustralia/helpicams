import { Document, Types } from "mongoose";

export interface TaskInterface extends Document {
  _id: Types.ObjectId | string;
  hotel: Types.ObjectId | string;
  area: Types.ObjectId | string | null;
  task: string;
  is_active: boolean;
}
