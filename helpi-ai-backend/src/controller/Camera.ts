import { RequestHandler } from "express";
import { generateCameraCode } from "../utils/GenerateCameraCode";
import { Camera } from "../models/Camera";
import aws from "aws-sdk";
import { pusher } from "../utils/Pusher";
import { UserHotel } from "../models/UserHotel";
import { User } from "../models/User";
import { sign, verify, SignOptions } from "jsonwebtoken";
import { TaskAssignment } from "../models/TaskAssignment";
import { Types, isValidObjectId } from "mongoose";
import { SOSIncident } from "../models/SOSIncedent";
import { sendSOSMail } from "../service/email_service";
////////////////////////////////////////////////////////////////////////////////
import { RoomRecognition } from "../models/RoomRecognition";
import { TaskRecognition } from "../models/TaskRecognition";
////////////////////////////////////////////////////////////////////////////////

aws.config.update({
  region: process.env.AWS_REGION,
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
});

// EC2 Instance Launch

import { EC2Client, RunInstancesCommand } from "@aws-sdk/client-ec2";

const ec2Client = new EC2Client({ region: process.env.AWS_REGION });

const runCommand = new RunInstancesCommand({
  LaunchTemplate: {
    LaunchTemplateName: "HelpiYOLO_launch",
    Version: "$Default",
  },
  MinCount: 1,
  MaxCount: 1,
  KeyName: "myyolokp",
});

async function launchInstance() {
  try {
    const result = await ec2Client.send(runCommand);
    console.log("Instance launched:", result.Instances?.[0]?.InstanceId);
  } catch (err) {
    console.error("Launch failed:", err);
  }
}

// Kinesis Video Stream
const kinesis = new aws.KinesisVideo();

const createKinesisStream = async (channel_name: string) => {
  const params = {
    StreamName: channel_name,
    DataRetentionInHours: 24,
  };

  try {
    await kinesis.createStream(params).promise();
    return params.StreamName;
  } catch (e) {
    if (e.code === "ResourceInUseException") {
      console.log("Stream already exists:", e);
      return params.StreamName;
    } else {
      console.log(e);
      throw e;
    }
  }
};

const getKinesisStreamArn = async (stream_name: string) => {
  const params = {
    StreamName: stream_name,
  };

  try {
    const data = await kinesis.describeStream(params).promise();
    const streamArn = data.StreamInfo?.StreamARN;

    console.log("Stream ARN:", streamArn);
    return streamArn;
  } catch (e) {
    console.log(e);
    throw e;
  }
};

export const registerCamera: RequestHandler = async (req, res) => {
  try {
    if (!req.body.hotel) {
      return res
        .status(400)
        .send({ message: "You need to specify the hotel the camera is for." });
    }

    if (!req.body.serial_no) {
      return res
        .status(400)
        .send({ message: "You need to specify the camera serial number." });
    }

    const cameraDetails = await Camera.findOne({
      serial_no: req.body.serial_no,
    }).lean();

    const cameraData = {
      hotel: cameraDetails?.hotel || req.body.hotel,
      serial_no: cameraDetails?.serial_no || req.body.serial_no,
      name: cameraDetails?.name || req.body.name || "",
      camera_unique_id:
        cameraDetails?.camera_unique_id || (await generateCameraCode()),
    };

    await Camera.findOneAndUpdate(
      { serial_no: cameraData.serial_no },
      cameraData,
      { upsert: true, setDefaultsOnInsert: true }
    );

    return res.status(200).send({ cameraData });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const pairCamera: RequestHandler = async (req, res) => {
  try {
    const existingCamera = await Camera.findOne({
      device_id: req.body.device_id,
    }).lean();

    if (existingCamera?._id) {
      if (existingCamera?.is_active) {
        return res.status(400).send({ message: "Camera already registered!" });
      } else {
        return res.status(400).send({
          message: "Camera already registered and is currently deactivated!",
        });
      }
    }

    const cameraDetails = await Camera.findOne({
      camera_unique_id: req.body.camera_unique_id,
    }).lean();

    if (!cameraDetails?._id) {
      return res.status(400).send({ message: "Camera not registered!" });
    }

    // if (cameraDetails?.camera_unique_id !== req.body.camera_unique_id) {
    //   return res
    //     .status(400)
    //     .send({ message: "Camera serial number and registered id mismatch!" });
    // }

    const channel_name = `${req.body.device_id}-${req.body.camera_unique_id}-${cameraDetails.serial_no}`;

    const stream_name = await createKinesisStream(channel_name);
    const arn = await getKinesisStreamArn(stream_name);

    const cameraData = await Camera.findByIdAndUpdate(
      cameraDetails._id,
      {
        device_id: req.body.device_id,
        device_name: req.body.device_name,
        channel_name,
        arn,
        device_manufacturer: req.body.device_manufacturer,
        device_model: req.body.device_model,
      },
      { new: true }
    );

    pusher.trigger(cameraDetails?.camera_unique_id, "pairing", cameraData);

    return res
      .status(200)
      .send({ message: "Camera pairing successful!", cameraData });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const fetchCameraDetails: RequestHandler = async (req, res) => {
  try {
    const cameraDetails = await Camera.findOne({
      camera_unique_id: req.query.camera_unique_id,
    });
    return res.status(200).send({ message: "Done!", cameraDetails });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const fetchCameraDetailsById: RequestHandler = async (req, res) => {
  try {
    let cond = {};
    if (isValidObjectId(req.query.cameraId)) {
      cond = { _id: req.query.cameraId };
    } else {
      cond = { camera_unique_id: req.query.cameraId };
    }
    const cameraDetails = await Camera.findOne(cond).populate("hotel");
    return res.status(200).send({ message: "Done!", cameraDetails });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const fetchAllCameras: RequestHandler = async (req, res) => {
  try {
    let aggr: any = [];
    const limit = req.query.limit ? Number(req.query.limit) : 0;
    const offset = req.query.page
      ? ((Number(req.query.page) > 0 ? Number(req.query.page) : 1) - 1) * limit
      : 0;

    if (req.userData?.role === "supervisor" || req.userData?.role === "owner") {
      const hotels = await UserHotel.find({ user: req.userData.userId })
        .select("hotel")
        .lean();
      aggr = [
        ...aggr,
        { $match: { hotel: { $in: hotels.map((h) => h.hotel) } } },
      ];
    }

    if (req.query.sort === "created_asc") {
      aggr.push({ $sort: { createdAt: 1 } });
    } else if (req.query.sort === "name_asc") {
      aggr.push({ $sort: { name: 1 } });
    } else if (req.query.sort === "name_desc") {
      aggr.push({ $sort: { name: -1 } });
    } else {
      aggr.push({ $sort: { createdAt: -1 } });
    }

    aggr.push(
      { $match: { is_active: req.query.active === "false" ? false : true } },
      {
        $lookup: {
          from: "hotels",
          localField: "hotel",
          foreignField: "_id",
          as: "hotel",
        },
      },
      {
        $unwind: {
          path: "$hotel",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "camera",
          as: "user",
        },
      },
      {
        $unwind: {
          path: "$user",
          preserveNullAndEmptyArrays: true,
        },
      }
    );

    if (req.query.search) {
      aggr.push({
        $match: {
          $or: [
            { name: { $regex: req.query.search, $options: "i" } },
            { "hotel.name": { $regex: req.query.search, $options: "i" } },
          ],
        },
      });
    }

    const camera_count = await Camera.aggregate([
      ...aggr,
      { $group: { _id: null, count: { $sum: 1 } } },
      { $project: { _id: 0 } },
    ]);

    if (limit) {
      aggr.push({ $skip: offset });
      aggr.push({ $limit: limit });
    }

    const cameras = await Camera.aggregate([...aggr]);
    ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
    ///// temporarily launch room recognition program here - ideally moves to where status='play' is set
    //launchInstance();

    ///////////////////////////////////////////////////////////////////////////////////////////////////////////////
    //console.log("fetchAllCameras - response");
    //console.log(JSON.stringify(cameras, null, 2));
    return res
      .status(200)
      .send({ cameras, total_count: camera_count?.[0]?.count });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const updateCamera: RequestHandler = async (req, res) => {
  try {
    if (!req.body._id || !req.body.name) {
      return res.status(400).send({ message: "Camera Id and name is needed!" });
    }

    await Camera.findByIdAndUpdate(req.body._id, { name: req.body.name });

    return res.status(200).send({ message: "Done" });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const deactivateCamera: RequestHandler = async (req, res) => {
  try {
    if (!req.query._id) {
      return res.status(400).send({ message: "Camera Id needed!" });
    }

    const camera = await Camera.findByIdAndUpdate(
      req.query._id,
      { is_active: false },
      { new: true }
    );

    await User.updateMany({ camera: camera?._id }, { camera: null });

    // pusher.trigger("logout", "camera", { device_id: camera?.device_id });

    return res.status(200).send({ message: "Camera deactivated successfully" });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const activateCamera: RequestHandler = async (req, res) => {
  try {
    if (!req.query._id) {
      return res.status(400).send({ message: "Camera Id needed!" });
    }

    await Camera.findByIdAndUpdate(req.query._id, { is_active: true });

    return res.status(200).send({ message: "Camera activated successfully" });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const fetchRoomDetails: RequestHandler = async (req, res) => {
  try {
    console.log("finding room recognition details");
    const filter: any = {}; // Support both user_id and camera_id for flexibility
    if (req.query.user_id) filter.user_id = req.query.user_id;
    if (req.query.camera_id) filter.camera_id = req.query.camera_id;
    const roomDetails = await RoomRecognition.find(filter).sort({
      createdAt: -1,
    });

    return res
      .status(200)
      .send({ message: "Recognition database found", roomDetails });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occurred!", error });
  }
};

export const cameraLogin: RequestHandler = async (req, res) => {
  try {
    const aggr = [];
    if (!req.body.email) {
      return res
        .status(400)
        .send({ message: "Account Id or email is missing!" });
    }

    const user = await User.findOne({
      $or: [
        { account_no: req.body.email },
        { email: { $regex: req.body.email, $options: "i" } },
      ],
      is_active: true,
    }).lean();

    if (!user) {
      return res
        .status(400)
        .send({ message: "Account does not exist or has been deactivated!" });
    }

    const camera = await Camera.findOne({
      device_id: req.body.device_id,
      is_active: true,
    }).lean();

    if (!camera) {
      return res.status(400).send({ message: "Camera is not registered" });
    }

    if (user?.camera && String(user.camera) !== String(camera._id)) {
      return res
        .status(400)
        .send({ message: "User already loggedin on another device!" });
    }

    const camera_user = await User.findOne({
      camera: camera._id,
    }).lean();

    // console.log("Camera: ", camera?._id);
    // console.log(camera_user?._id);
    // console.log(user?._id);
    // console.log(String(user._id) !== String(camera_user?._id));
    // console.log(
    //   camera_user?._id && String(user._id) !== String(camera_user._id)
    // );

    if (camera_user?._id && String(user._id) !== String(camera_user._id)) {
      return res.status(400).send({ message: "Camera already loggedin!" });
    }

    await Camera.updateMany(
      { device_id: camera?.device_id },
      {
        device_manufacturer: req.body.device_manufacturer,
        device_model: req.body.device_model,
      }
    );

    const token = sign(
      {
        userId: user._id,
        cameraId: camera._id,
        channel_name: camera.channel_name,
      },
      process.env.JWT_SECRET as string,
      {
        expiresIn: process.env.JWT_EXPIRY as SignOptions["expiresIn"],
      }
    );

    await User.findByIdAndUpdate(user._id, { camera: camera._id });

    await TaskAssignment.updateMany(
      { user: user._id, start_time: null, end_time: null },
      { camera: camera._id }
    );

    aggr.push(
      { $match: { _id: camera._id } },
      {
        $lookup: {
          from: "hotels",
          localField: "hotel",
          foreignField: "_id",
          as: "hotel",
        },
      },
      {
        $unwind: {
          path: "$hotel",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "camera",
          as: "user",
        },
      },
      {
        $unwind: {
          path: "$user",
          preserveNullAndEmptyArrays: true,
        },
      }
    );

    const cameraDetails = await Camera.aggregate([...aggr]);

    pusher.trigger("login", "camera", { cameraDetails: cameraDetails[0] });

    return res.status(200).send({ token, channel_name: camera.channel_name });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const signal: RequestHandler = async (req, res) => {
  try {
    if (!req.cameraUserData?.channel_name) {
      return res.status(401).send({ message: "Authorization Token invalid!" });
    }

    if (req.query.action === "sos_on") {
      await Camera.findByIdAndUpdate(req.cameraUserData.cameraId, {
        sos: true,
      });
      createSosIncident(
        req.cameraUserData?.userId as string,
        req.cameraUserData?.channel_name as string
      );
    }

    if (req.query.action === "sos_off") {
      await Camera.findByIdAndUpdate(req.cameraUserData.cameraId, {
        sos: false,
      });
    }

    if (req.query.action === "play") {
      await Camera.findByIdAndUpdate(req.cameraUserData.cameraId, {
        status: "play",
        detecting: false,
      });
      //launchInstance();
    }

    if (req.query.action === "stop") {
      await Camera.findByIdAndUpdate(req.cameraUserData.cameraId, {
        status: "stop",
        detecting: false,
        sos: false,
      });
      await User.findByIdAndUpdate(req.cameraUserData.userId, { camera: null });
    }

    pusher.trigger("camera-action", "signal", {
      action: req.query.action,
      channel_name: req.cameraUserData?.channel_name,
    });
    return res.status(200).send({ message: "Done" });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const fetchHlsStreamSessionUrl: RequestHandler = async (req, res) => {
  try {
    // const kinesisVideo = new aws.KinesisVideo();
    const { channel_name } = req.query;
    const getDataEndpointParams = {
      StreamName: channel_name,
      APIName: "GET_HLS_STREAMING_SESSION_URL",
    };

    const dataEndpoint = await kinesis
      // @ts-ignore
      .getDataEndpoint(getDataEndpointParams)
      .promise();
    const kinesisVideoArchivedMedia = new aws.KinesisVideoArchivedMedia({
      endpoint: dataEndpoint.DataEndpoint,
    });

    const hlsStreamingSessionURLParams = {
      StreamName: channel_name,
      PlaybackMode: "LIVE_REPLAY",
      HLSFragmentSelector: {
        FragmentSelectorType: "SERVER_TIMESTAMP",
        TimestampRange: {
          StartTimestamp: new Date(Date.now() - 5 * 1000),
        },
      },
    };

    const hlsStream = await kinesisVideoArchivedMedia
      // @ts-ignore
      .getHLSStreamingSessionURL(hlsStreamingSessionURLParams)
      .promise();

    res.status(200).send({ hlsStream });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const delinkCamera: RequestHandler = async (req, res) => {
  try {
    const camera = await Camera.findByIdAndUpdate(
      req.query.cameraId,
      {
        status: "stop",
      },
      { new: true }
    );
    await User.updateMany({ camera: req.query.cameraId }, { camera: null });

    // pusher.trigger("logout", "camera", { device_id: camera?.device_id });

    return res.status(200).send({ message: "Camera de-linked successfully!" });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const getSOSIncident: RequestHandler = async (req, res) => {
  try {
    const sosIncident = await SOSIncident.findById(req.query.id).lean();
    const getDataEndpointParams = {
      StreamName: sosIncident?.stream_name,
      APIName: "GET_HLS_STREAMING_SESSION_URL",
    };

    const dataEndpoint = await kinesis
      // @ts-ignore
      .getDataEndpoint(getDataEndpointParams)
      .promise();
    const kinesisVideoArchivedMedia = new aws.KinesisVideoArchivedMedia({
      endpoint: dataEndpoint.DataEndpoint,
    });

    const hlsStream = await kinesisVideoArchivedMedia
      .getHLSStreamingSessionURL({
        StreamName: sosIncident?.stream_name,
        PlaybackMode: "LIVE",
      })
      .promise();

    const camera = await Camera.findOne({
      channel_name: sosIncident?.stream_name,
    });

    return res.status(200).send({
      message: "Done!",
      hlsStream: hlsStream,
      device_manufacturer: camera?.device_manufacturer,
      device_model: camera?.device_model,
    });
  } catch (error) {
    console.error(error);
    return res
      .status(400)
      .send({ message: error?.message || "Error occured!", error: error });
  }
};

const createSosIncident = async (
  camera_user_id: string,
  channel_name: string
) => {
  try {
    const sos_incident_id = new Types.ObjectId();
    const newSosIncident = new SOSIncident({
      _id: sos_incident_id,
      user: camera_user_id,
      sos_on_time: new Date(),
      stream_name: channel_name,
    });
    const savedSosIncident = await newSosIncident.save();

    const user_hotels = await UserHotel.find({ user: camera_user_id })
      .select("hotel")
      .lean();
    const hotel_users = await UserHotel.find({
      hotel: { $in: user_hotels.map((uh) => uh.hotel) },
    })
      .select("user")
      .lean();
    const users = await User.find({
      _id: { $in: hotel_users.map((uh) => uh.user) },
      role: { $in: ["owner", "supervisor"] },
    })
      .select("email")
      .lean();
    const emails = users.map((u) => u.email);
    console.log("Emails:", emails);

    const link = `${process.env.UI_HOST}/sos-incident/${savedSosIncident._id}`;
    await sendSOSMail(link, emails as [string]);

    return savedSosIncident;
  } catch (error) {
    console.error(error);
    return null;
  }
};

export const switchSOS: RequestHandler = async (req, res) => {
  try {
    if (req.userData?.role === "cleaner") {
      return res
        .status(401)
        .send({ message: "Sorry! You are not authorized to access!" });
    }
    const camera = await Camera.findByIdAndUpdate(
      req.query.cameraId,
      {
        sos: false,
      },
      { new: true }
    ).lean();

    if (!camera?._id || !camera?.channel_name) {
      return res.status(400).send({ message: "Camera not registered!" });
    }

    pusher.trigger(camera?.channel_name, "sos_off", {
      channel_name: camera?.channel_name,
      message: "SOS is resolved!",
    });
    pusher.trigger("camera-action", "signal", {
      action: "sos_off",
      channel_name: camera?.channel_name,
    });

    return res.status(200).send({ message: "Done!" });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};
