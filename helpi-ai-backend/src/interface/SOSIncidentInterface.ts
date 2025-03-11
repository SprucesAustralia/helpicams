import { Document, Types } from "mongoose";

export interface SOSIncidentInterface extends Document {
  _id: Types.ObjectId | string;
  user: Types.ObjectId | string;
  sos_off_time: Date;
  sos_on_time: Date;
  notes: string;
  sos_video_url: string;
  stream_name: string;
}
