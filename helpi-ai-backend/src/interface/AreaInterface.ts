import { Document, Types } from "mongoose";

export interface AreaInterface extends Document {
  _id: Types.ObjectId | string;
  area: string;
  description: string;
  image: string;
  hotel: Types.ObjectId | string;
  is_active: boolean;
}
