import { Document, Types } from "mongoose";

export interface HotelInterface extends Document {
  _id: Types.ObjectId | string;
  name: string;
  address: string;
  phone_no_primary: string;
  phone_no_secondary: string;
  email_primary: string;
  email_secondary: string;
  lat: string;
  lng: string;
  is_active: boolean;
}
