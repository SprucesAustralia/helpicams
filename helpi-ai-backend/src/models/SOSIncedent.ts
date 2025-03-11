import { dbConnection } from "../config/connection";
import { Model, Schema, Types } from "mongoose";
import { SOSIncidentInterface } from "../interface/SOSIncidentInterface";

const SOSIncidentSchema: Schema = new Schema(
  {
    user: {
      type: Types.ObjectId || String,
      ref: "users",
      required: [true, "User is mandatory"],
    },
    sos_off_time: { type: Date },
    sos_on_time: { type: Date },
    notes: { type: String },
    sos_video_url: { type: String },
    stream_name: { type: String },
  },
  { timestamps: true, versionKey: false }
);

export const SOSIncident: Model<SOSIncidentInterface> =
  dbConnection.model<SOSIncidentInterface>("sos_incidents", SOSIncidentSchema);
