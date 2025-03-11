import { Document, Types } from "mongoose";

export interface UserHotelInterface extends Document {
  _id: Types.ObjectId | string;
  user: Types.ObjectId | string;
  hotel: Types.ObjectId | string;
}
