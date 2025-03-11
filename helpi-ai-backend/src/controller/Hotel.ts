import { RequestHandler } from "express";
import { Hotel } from "../models/Hotel";
import { Types } from "mongoose";
import { UserHotel } from "../models/UserHotel";
import { Area } from "../models/Area";
import { User } from "../models/User";

export const upsertHotel: RequestHandler = async (req, res) => {
  try {
    let hotelData = {};

    const hotelId = req.body.id || new Types.ObjectId();

    Object.keys(req.body).map((key) => {
      switch (key) {
        case "name":
          hotelData = { ...hotelData, name: req.body.name };
          break;
        case "address":
          hotelData = { ...hotelData, address: req.body.address };
          break;
        case "phone_no_primary":
          hotelData = {
            ...hotelData,
            phone_no_primary: req.body.phone_no_primary,
          };
          break;
        case "phone_no_secondary":
          hotelData = {
            ...hotelData,
            phone_no_secondary: req.body.phone_no_secondary,
          };
          break;
        case "email_primary":
          hotelData = { ...hotelData, email_primary: req.body.email_primary };
          break;
        case "email_secondary":
          hotelData = {
            ...hotelData,
            email_secondary: req.body.email_secondary,
          };
          break;
        case "lat":
          hotelData = {
            ...hotelData,
            lat: req.body.lat,
          };
          break;
        case "lng":
          hotelData = {
            ...hotelData,
            lng: req.body.lng,
          };
          break;
        case "is_active":
          hotelData = { ...hotelData, is_active: req.body.is_active };
          break;
      }
    });

    await Hotel.findByIdAndUpdate(hotelId, hotelData, {
      upsert: true,
      setDefaultsOnInsert: true,
    });

    const user = await User.findById(req.userData?.userId).lean();

    if (user && user.role === "owner") {
      await UserHotel.findOneAndUpdate(
        { user: req.userData?.userId, hotel: hotelId },
        { user: req.userData?.userId, hotel: hotelId },
        { upsert: true, setDefaultsOnInsert: true }
      );
    }

    if (req.body?.areas?.length) {
      await Area.deleteMany({ hotel: hotelId });

      for (let area of req.body?.areas) {
        await Area.findByIdAndUpdate(
          area?._id,
          { ...area, hotel: hotelId },
          { upsert: true, setDefaultsOnInsert: true }
        );
      }
    }

    return res.send({ message: "Done", _id: hotelId });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const fetchHotels: RequestHandler = async (req, res) => {
  try {
    let aggr: any = [];
    const limit = req.query.limit ? Number(req.query.limit) : 0;
    const offset = req.query.page
      ? ((Number(req.query.page) > 0 ? Number(req.query.page) : 1) - 1) * limit
      : 0;

    aggr.push(
      { $match: { is_active: req.query.active === "false" ? false : true } },
      {
        $lookup: {
          from: "user_hotels",
          localField: "_id",
          foreignField: "hotel",
          pipeline: [
            {
              $lookup: {
                from: "users",
                localField: "user",
                foreignField: "_id",
                pipeline: [
                  {
                    $match: {
                      role: "owner",
                    },
                  },
                  { $match: { is_active: true } },
                ],
                as: "owner_hotel",
              },
            },
            {
              $unwind: {
                path: "$owner_hotel",
              },
            },
          ],
          as: "user",
        },
      },
      {
        $lookup: {
          from: "areas",
          localField: "_id",
          foreignField: "hotel",
          as: "areas",
        },
      },
      {
        $lookup: {
          from: "tasks",
          localField: "_id",
          foreignField: "hotel",
          as: "tasks",
        },
      },
      {
        $lookup: {
          from: "user_hotels",
          localField: "_id",
          foreignField: "hotel",
          pipeline: [
            {
              $lookup: {
                from: "users",
                localField: "user",
                foreignField: "_id",
                pipeline: [
                  {
                    $match: {
                      role: "cleaner",
                    },
                  },
                  { $match: { is_active: true } },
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
                  },
                ],
                as: "cleaners",
              },
            },
            {
              $unwind: "$cleaners",
            },
          ],
          as: "cleaner",
        },
      }
    );

    if (req.userData?.role === "cleaner") {
      return res
        .status(401)
        .send({ message: "Sorry! You are not authorized to access!" });
    }

    if (req.userData?.role === "supervisor" || req.userData?.role === "owner") {
      const hotels = await UserHotel.find({ user: req.userData.userId })
        .select("hotel")
        .lean();
      aggr = [
        ...aggr,
        { $match: { _id: { $in: hotels.map((h) => h.hotel) } } },
      ];
    }

    if (req.query.search) {
      aggr.push({
        $match: { name: { $regex: req.query.search, $options: "i" } },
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

    const hotel_count = await Hotel.aggregate([
      ...aggr,
      { $group: { _id: null, count: { $sum: 1 } } },
      { $project: { _id: 0 } },
    ]);

    if (limit) {
      aggr.push({ $skip: offset });
      aggr.push({ $limit: limit });
    }

    const hotels = await Hotel.aggregate([...aggr]);

    return res.send({ hotels, total_count: hotel_count?.[0]?.count });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const fetchHotelById: RequestHandler = async (req, res) => {
  try {
    const hotel = await Hotel.aggregate([
      { $match: { _id: new Types.ObjectId(req.query.id as string) } },
      {
        $lookup: {
          from: "areas",
          localField: "_id",
          foreignField: "hotel",
          as: "areas",
        },
      },
    ]);

    return res.send({ hotel: hotel[0] });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const deleteHotelById: RequestHandler = async (req, res) => {
  try {
    // console.log(req.query.hoteId);
    if (req.userData?.role !== "admin") {
      return res
        .status(401)
        .send({ message: "Please contact admin to deactivate the Building!" });
    }
    await Hotel.findByIdAndUpdate(req.query.hotelId, { is_active: false });
    // const user_hotels = await UserHotel.find({ hotel: req.query.hotelId })
    //   .select("hotel")
    //   .lean();
    // for (let uh of user_hotels) {
    //   await User.findByIdAndUpdate(uh.user, { is_active: false });
    // }
    return res.status(200).send({ message: "Building is deactivated!" });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const activateHotelById: RequestHandler = async (req, res) => {
  try {
    if (req.userData?.role !== "admin") {
      return res
        .status(401)
        .send({ message: "Please contact admin to activate the Building!" });
    }
    await Hotel.findByIdAndUpdate(req.query.hotelId, { is_active: true });

    return res.status(200).send({ message: "Building Activated!" });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const uploadFile: RequestHandler = (req, res) => {
  try {
    return res.status(200).send({
      file_url: (req as any).file?.location,
      message: "File upload successful!",
    });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};
