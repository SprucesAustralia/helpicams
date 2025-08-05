import { Document, Types } from "mongoose";

export interface CameraInterface extends Document {
  _id: Types.ObjectId | string;
  name: string;
  camera_unique_id: string;
  channel_name: string;
  device_id: string;
  device_name: string;
  device_manufacturer: string;
  device_model: string;
  device_type: string;
  serial_no: string;
  arn: string;
  hotel: Types.ObjectId | string;
  is_active: boolean;
  sos: boolean;
  status: string;
  detecting: boolean;
}
