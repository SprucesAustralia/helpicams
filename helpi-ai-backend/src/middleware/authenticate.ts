import { RequestHandler } from "express";
import { verify } from "jsonwebtoken";
import { User } from "../models/User";

export interface TokenData {
  userId: string;
  name: string;
  role: string;
}

export interface CameraTokenData {
  userId: string;
  cameraId: string;
  channel_name: string;
}

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  try {
    const authHeader = req.headers["authorization"] as string;
    const token = authHeader.split(" ")[1];
    if (token != null) {
      let d: TokenData = verify(
        token,
        process.env.JWT_SECRET as string
      ) as TokenData;
      req.userData = d;
      const user = await User.findById(d.userId).lean();
      if (user?.is_active) {
        next();
      } else {
        return res.status(401).send({
          message: "User account is deactivated! Please contact admin.",
        });
      }
    } else {
      return res.status(401).send({ message: "Authorization Token missing!" });
    }
  } catch (error) {
    return res.status(401).send({ message: "Error occured!", error: error });
  }
};

export const isCameraAuthenticated: RequestHandler = async (req, res, next) => {
  try {
    const authHeader = req.headers["authorization"] as string;
    const token = authHeader.split(" ")[1];
    if (token != null) {
      let d: CameraTokenData = verify(
        token,
        process.env.JWT_SECRET as string
      ) as CameraTokenData;
      req.cameraUserData = d;
      const user = await User.findById(d.userId).lean();
      if (user?.is_active) {
        next();
      } else {
        return res.status(401).send({
          message: "User account is deactivated! Please contact admin.",
        });
      }
    } else {
      return res.status(401).send({ message: "Authorization Token missing!" });
    }
  } catch (error) {
    return res.status(401).send({ message: "Error occured!", error: error });
  }
};
