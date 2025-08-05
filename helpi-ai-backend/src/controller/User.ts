import { RequestHandler } from "express";
import { User } from "../models/User";
import { compareSync, hashSync } from "bcryptjs";
import { sign, verify, SignOptions } from "jsonwebtoken";
import { roles } from "../config/constants";
import { randomAccountId } from "../utils/GenerateAccountNo";
import { UserHotel } from "../models/UserHotel";
import { TokenData } from "../middleware/authenticate";
import { Types } from "mongoose";
import crypto from "crypto";

import {
  sendForgotPasswordMail,
  sendPasswordResetSuccessMail,
  sendUserRegistrationMail,
} from "../service/email_service";

export const registerUser: RequestHandler = async (req, res) => {
  try {
    const account_no = await randomAccountId();
    let userData = {};

    if (!req.body.email) {
      return res.status(400).send({ message: "Email is missing!" });
    }

    const existingUser = await User.findOne({ email: req.body.email }).lean();

    if (existingUser?._id) {
      return res
        .status(400)
        .send({ message: "User with the same email already exist!" });
    }

    Object.keys(req.body).map((key) => {
      switch (key) {
        case "name":
          userData = { ...userData, name: req.body.name };
          break;
        case "email":
          userData = { ...userData, email: req.body.email };
          break;
        case "password":
          userData = {
            ...userData,
            password: hashSync(req.body.password, 12),
          };
          break;
        case "phone_no":
          userData = { ...userData, phone_no: req.body.phone_no };
          break;
        case "employee_id":
          userData = { ...userData, employee_id: req.body.employee_id };
          break;
        case "image":
          userData = { ...userData, image: req.body.image };
          break;
        case "role":
          userData = { ...userData, role: req.body.role };
          break;
        case "first_login":
          userData = { ...userData, first_login: req.body.first_login };
          break;
        case "is_active":
          userData = { ...userData, is_active: req.body.is_active };
          break;
      }
    });

    userData = { ...userData, account_no };

    const user = await User.findOneAndUpdate(
      { email: req.body.email },
      userData,
      {
        upsert: true,
        setDefaultsOnInsert: true,
        lean: true,
        new: true,
      }
    );

    await UserHotel.deleteMany({ user: user?._id });

    if (req.body.hotels?.length) {
      for (let hotel of req.body.hotels) {
        const userHotel = {
          user: user?._id,
          hotel,
        };

        await UserHotel.findOneAndUpdate(userHotel, userHotel, {
          upsert: true,
          setDefaultsOnInsert: true,
        });
      }
    }

    sendUserRegistrationMail(
      user?.name || "",
      user?.email as string,
      user?.account_no as string,
      req.body.password
    );

    return res.send({ message: "Done", _id: user?._id });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const updateUser: RequestHandler = async (req, res) => {
  try {
    let userData = {};
    const account_no = await randomAccountId();
    let token = null;
    let refresh_token = null;

    if (!req.body._id) {
      return res.status(400).send({ message: "User unique id is missing!" });
    }

    Object.keys(req.body).map((key) => {
      switch (key) {
        case "name":
          userData = { ...userData, name: req.body.name };
          break;
        case "email":
          userData = { ...userData, email: req.body.email };
          break;
        case "password":
          userData = {
            ...userData,
            password: hashSync(req.body.password, 12),
          };
          break;
        case "phone_no":
          userData = { ...userData, phone_no: req.body.phone_no };
          break;
        case "account_no":
          userData = { ...userData, account_no: account_no };
          break;
        case "employee_id":
          userData = { ...userData, employee_id: req.body.employee_id };
          break;
        case "image":
          userData = { ...userData, image: req.body.image };
          break;
        case "role":
          userData = { ...userData, role: req.body.role };
          break;
        case "first_login":
          userData = { ...userData, first_login: req.body.first_login };
          break;
        case "camera":
          userData = { ...userData, camera: req.body.camera };
          break;
        case "is_active":
          userData = { ...userData, is_active: req.body.is_active };
          break;
      }
    });

    const user = await User.findByIdAndUpdate(req.body._id, userData, {
      upsert: true,
      setDefaultsOnInsert: true,
      lean: true,
      new: true,
    });

    if (req.userData?.userId === req.body._id) {
      token = sign(
        {
          userId: user?._id,
          name: user?.name,
          role: user?.role,
        },
        process.env.JWT_SECRET as string,
        {
          expiresIn: process.env.JWT_EXPIRY as SignOptions["expiresIn"],
        }
      );
      refresh_token = sign(
        {
          userId: user?._id,
          name: user?.name,
          role: user?.role,
        },
        process.env.JWT_SECRET as string,
        {
          expiresIn: process.env.REFRESH_EXPIRY as SignOptions["expiresIn"],
        }
      );
    }

    if (req.body.hotels && req.body.hotels?.length) {
      const user_hotels = await UserHotel.find({ user: req.userData?.userId })
        .select("hotel")
        .lean();
      await UserHotel.deleteMany({
        $and: [
          { user: user?._id },
          { hotel: { $in: user_hotels.map((uh) => uh.hotel) } },
        ],
      });

      for (let hotel of req.body.hotels) {
        const userHotel = {
          user: user?._id,
          hotel,
        };

        await UserHotel.findOneAndUpdate(userHotel, userHotel, {
          upsert: true,
          setDefaultsOnInsert: true,
        });
      }
    }

    return res.send({ message: "Done", _id: user?._id, token, refresh_token });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const login: RequestHandler = async (req, res) => {
  try {
    if (!req.body.email) {
      return res
        .status(400)
        .send({ message: "User Email or Account Id is missing!" });
    }

    if (!req.body.password) {
      return res.status(400).send({ message: "User Password is missing!" });
    }

    const userData = await User.findOne({
      $or: [
        { email: req.body.email.toLowerCase() },
        { account_no: req.body.email.toLowerCase() },
      ],
      is_active: true,
    });

    if (!userData?._id) {
      return res.status(400).send({ message: "Wrong email or password!" });
    }

    if (!userData?.is_active) {
      return res.status(400).send({ message: "Account has been deactivated!" });
    }

    const isValidPassword = compareSync(req.body.password, userData?.password);
    if (!isValidPassword) {
      return res.status(400).send({ message: "Wrong password!" });
    }

    const token = sign(
      {
        userId: userData._id,
        name: userData?.name,
        role: userData?.role,
      },
      process.env.JWT_SECRET as string,
      {
        expiresIn: process.env.JWT_EXPIRY as SignOptions["expiresIn"],
      }
    );
    const refresh_token = sign(
      {
        userId: userData._id,
        name: userData?.name,
        role: userData?.role,
      },
      process.env.JWT_SECRET as string,
      {
        expiresIn: process.env.REFRESH_EXPIRY as SignOptions["expiresIn"],
      }
    );

    return res.send({
      token,
      refresh_token,
      id: userData?._id,
      name: userData?.name,
      role: userData?.role,
      first_login: userData?.first_login,
    });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const fetchUserById: RequestHandler = async (req, res) => {
  try {
    const aggr: any = [];

    aggr.push(
      {
        $match: {
          _id: new Types.ObjectId(req.query.userId as string),
        },
      },
      { $match: { is_active: true } },
      {
        $lookup: {
          from: "user_hotels",
          localField: "_id",
          foreignField: "user",
          pipeline: [
            {
              $project: {
                hotel: 1,
              },
            },
          ],
          as: "hotels",
        },
      },
      {
        $project: {
          email: 1,
          employee_id: 1,
          first_login: 1,
          hotel: "$hotels.hotel",
          image: 1,
          name: 1,
          phone_no: 1,
          role: 1,
        },
      }
    );

    const users = await User.aggregate([...aggr]);

    return res.send({ user: users[0] });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const fetchRoles: RequestHandler = (req, res) => {
  try {
    return res.send({
      roles: roles.filter((role: any) =>
        role.allow.includes(req.userData?.role)
      ),
    });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const regenerateTokens: RequestHandler = async (req, res) => {
  try {
    const { refresh_token } = req.body;

    if (refresh_token?.split(" ")?.[0] === "Bearer") {
      const decodedData: TokenData = verify(
        refresh_token.split(" ")?.[1],
        process.env.JWT_SECRET as string
      ) as TokenData;

      const user = await User.findById(decodedData.userId).lean();

      if (!user?._id) {
        return res.status(404).send({ message: "User doesn't exist!" });
      }

      const token = sign(
        {
          userId: decodedData.userId,
          name: decodedData?.name,
          role: decodedData?.role,
        },
        process.env.JWT_SECRET as string,
        {
          expiresIn: process.env.JWT_EXPIRY as SignOptions["expiresIn"],
        }
      );
      const refreshToken = sign(
        {
          userId: decodedData.userId,
          name: decodedData?.name,
          role: decodedData?.role,
        },
        process.env.JWT_SECRET as string,
        {
          expiresIn: process.env.REFRESH_EXPIRY as SignOptions["expiresIn"],
        }
      );

      return res.send({ token, refresh_token: refreshToken });
    }

    return res.status(401).send({ message: "Authentication failed!" });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const fetchUsers: RequestHandler = async (req, res) => {
  try {
    let aggr: any = [];
    const limit = req.query.limit ? Number(req.query.limit) : 0;
    const offset = req.query.page
      ? ((Number(req.query.page) > 0 ? Number(req.query.page) : 1) - 1) * limit
      : 0;

    if (req.userData?.role !== "admin") {
      const user_hotels = await UserHotel.find({ user: req.userData?.userId })
        .select("hotel")
        .lean();
      const hotel_users = await UserHotel.find({
        hotel: { $in: user_hotels.map((uh) => uh.hotel) },
      })
        .select("user")
        .lean();
      aggr = [
        ...aggr,
        {
          $match: {
            _id: { $in: hotel_users.map((hu) => hu.user) },
          },
        },
      ];
    }

    if (req.userData?.role === "owner") {
      aggr.push({
        $match: {
          $or: [
            {
              role: "owner",
            },
            {
              role: "supervisor",
            },
            {
              role: "cleaner",
            },
          ],
        },
      });
    } else if (req.userData?.role === "supervisor") {
      aggr.push({
        $match: {
          role: "cleaner",
        },
      });
    }

    aggr.push(
      {
        $match: { _id: { $ne: new Types.ObjectId(req.userData?.userId) } },
      },
      { $match: { is_active: req.query.active === "false" ? false : true } },
      {
        $lookup: {
          from: "user_hotels",
          localField: "_id",
          foreignField: "user",
          pipeline: [
            {
              $lookup: {
                from: "hotels",
                localField: "hotel",
                foreignField: "_id",
                as: "user_hotel",
              },
            },
            {
              $unwind: {
                path: "$user_hotel",
              },
            },
          ],
          as: "hotels",
        },
      },
      {
        $lookup: {
          from: "cameras",
          localField: "camera",
          foreignField: "_id",
          as: "camera",
        },
      },
      {
        $unwind: {
          path: "$camera",
          preserveNullAndEmptyArrays: true,
        },
      }
    );

    if (req.query.search) {
      aggr.push({
        $match: {
          $or: [
            { name: { $regex: req.query.search, $options: "i" } },
            { email: { $regex: req.query.search, $options: "i" } },
          ],
        },
      });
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

    const user_count = await User.aggregate([
      ...aggr,
      { $group: { _id: null, count: { $sum: 1 } } },
      { $project: { _id: 0 } },
    ]);

    if (limit) {
      aggr.push({ $skip: offset });
      aggr.push({ $limit: limit });
    }

    const users = await User.aggregate([...aggr]);

    return res.status(200).send({ users, total_count: user_count?.[0]?.count });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const sendForgotPasswordEmail: RequestHandler = async (req, res) => {
  try {
    const user = await User.findOne({
      $or: [
        { email: req.body.email.toLowerCase() },
        { account_no: req.body.email },
      ],
    });
    if (!user) {
      return res
        .status(400)
        .send({ message: "Email/Account Id is not registered!" });
    }
    const email_hash = await crypto
      .createHash("sha256")
      .update(Date.now().toString())
      .digest("hex");
    const link_expire_on = new Date(Date.now() + 300000);
    await User.findByIdAndUpdate(
      { _id: user?._id },
      { email_hash, link_expire_on }
    );
    const link = `${process.env.API_HOST}/api/v1/verify-forgot-password-email/${user?._id}?source=${email_hash}`;
    //console.log("link", link);
    //@ts-ignore
    await sendForgotPasswordMail(user?.name, user?.email, link);
    return res.status(200).send({
      message: "Reset password mail has been sent to registered email.",
      link: link,
    });
  } catch (e) {
    console.log(e);
    return res.status(400).send({ message: "Something went wrong" });
  }
};

export const verifyForgotPasswordEmail: RequestHandler = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select([
      "email_hash",
      "link_expire_on",
    ]);
    if (
      new Date(user?.link_expire_on as unknown as string).getTime() >
      new Date().getTime()
    ) {
      if (req.query.source === user?.email_hash) {
        await User.findByIdAndUpdate(req.params.id, {
          email_hash: null,
          link_expire_on: null,
        });
        console.log("Here");
        res.redirect(`${process.env.UI_HOST}/reset-password/${req.params.id}`);
        // return res
        //   .status(200)
        //   .send({ message: "reset password", id: req.params.id });
      } else {
        res.redirect(`${process.env.UI_HOST}/page-not-found`);
        // return res.status(400).send({ message: "page not found" });
      }
    } else {
      res.redirect(`${process.env.UI_HOST}/link-expired`);
      // return res.status(400).send({ message: "Link expired" });
    }
  } catch (e) {
    console.log(e);
    // return res.status(400).send({ message: "Something went wrong" });
    res.redirect(`${process.env.UI_HOST}/link-expired`);
  }
};

export const resetPassword: RequestHandler = async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.body.id }).select(
      "password name email"
    );
    if (!user) {
      return res.status(400).send({ message: "Email does not exist" });
    }
    user.password = hashSync(req.body.password, 12);
    await user.save();
    sendPasswordResetSuccessMail(user.name, user.email);
    return res.status(200).send({ message: "Password Changed Successfully" });
  } catch (e) {
    console.log(e);
    return res.status(400).send({ message: "Something went wrong" });
  }
};

// export const streamingAccessKeys: RequestHandler = async (req, res) => {
//   try {
//     if (req.userData?.role === "cleaner" || req.userData?.role === "admin") {
//       return res
//         .status(401)
//         .send({ message: "Sorry! You are not authorized to access!" });
//     }

//     res.status(200).send({
//       streamingAccessKey: process.env.STREAMING_AWS_ACCESS_KEY_ID,
//       streamingSecretKey: process.env.STREAMING_AWS_SECRET_ACCESS_KEY,
//     });
//   } catch (e) {
//     console.log(e);
//     return res.status(400).send({ message: "Something went wrong" });
//   }
// };

export const deactivateUser: RequestHandler = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.query.userId, { is_active: false });
    return res.status(200).send({ message: "User is deactivated!" });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const activateUser: RequestHandler = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.query.userId, { is_active: true });
    return res.status(200).send({ message: "User is activated!" });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const changePassword: RequestHandler = async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.body.userId });
    if (!user) {
      return res.status(400).send({ message: "User does not exist" });
    }
    const verified = compareSync(req.body.current_password, user?.password);
    if (!verified) {
      return res.status(400).send({ message: "Incorrect current password" });
    }
    user.password = hashSync(req.body.new_password, 12);

    if ("first_login" in req.body) {
      user.first_login = req.body.first_login;
    }

    await user.save();
    return res.status(200).send({
      id: user?._id,
      name: user?.name,
      role: user?.role,
      first_login: user?.first_login,
      message: "Password updated successfully",
    });
  } catch (e) {
    return res.status(500).send({ message: "Something went wrong" });
  }
};
