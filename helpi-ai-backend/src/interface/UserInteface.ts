import { Document, Types } from "mongoose";

export interface UserInterface extends Document {
  _id: Types.ObjectId | string;
  name: string;
  email: string;
  password: string;
  phone_no: string;
  account_no: string;
  employee_id: string;
  image: string;
  role: string;
  first_login: boolean;
  camera: Types.ObjectId | string;
  is_active: boolean;
  email_hash: string | null;
  link_expire_on: Date | null;
}
