import { RequestHandler } from "express";
import { isValidObjectId, Types } from "mongoose";
import { Task } from "../models/Task";
import { UserHotel } from "../models/UserHotel";

export const upsertTask: RequestHandler = async (req, res) => {
  try {
    let taskData = {};
    const taskId = req.body._id || new Types.ObjectId();

    if (
      !req.body.hotel ||
      (!isValidObjectId(req.body.hotel) &&
        String(new Types.ObjectId(req.body.hotel)) === req.body.hotel)
    ) {
      return res.status(400).send({
        message: "Hotel needs to be specified and should be valid refernce!",
      });
    }
    if (
      !req.body.area ||
      (!isValidObjectId(req.body.area) &&
        String(new Types.ObjectId(req.body.area)) === req.body.area)
    ) {
      return res.status(400).send({
        message: "Area needs to be specified and should be valid refernce!",
      });
    }

    Object.keys(req.body).map((key) => {
      switch (key) {
        case "hotel":
          taskData = { ...taskData, hotel: req.body.hotel };
          break;
        case "area":
          taskData = { ...taskData, area: req.body.area };
          break;
        case "task":
          taskData = { ...taskData, task: req.body.task };
          break;
      }
    });

    await Task.findByIdAndUpdate(taskId, taskData, {
      upsert: true,
      setDefaultsOnInsert: true,
    });

    return res.status(200).send({ message: "Done!" });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const fetchTasks: RequestHandler = async (req, res) => {
  try {
    let aggr: any = [];
    const limit = req.query.limit ? Number(req.query.limit) : 0;
    const offset = req.query.page
      ? ((Number(req.query.page) > 0 ? Number(req.query.page) : 1) - 1) * limit
      : 0;

    if (req.userData?.role !== "admin") {
      if (req.userData?.role === "cleaner") {
        return res
          .status(401)
          .send({ message: "Sorry! You are not authorized to access!" });
      } else {
        const hotels = await UserHotel.find({ user: req.userData?.userId })
          .select("hotel")
          .lean();
        aggr = [
          ...aggr,
          { $match: { hotel: { $in: hotels.map((h) => h.hotel) } } },
        ];
      }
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
          from: "areas",
          localField: "area",
          foreignField: "_id",
          as: "area",
        },
      },
      {
        $unwind: {
          path: "$area",
          preserveNullAndEmptyArrays: true,
        },
      }
    );

    if (req.query.search) {
      aggr.push({
        $match: { task: { $regex: req.query.search, $options: "i" } },
      });
    }

    if (req.query.sort === "created_asc") {
      aggr.push({ $sort: { createdAt: 1 } });
    } else if (req.query.sort === "name_asc") {
      aggr.push({ $sort: { task: 1 } });
    } else if (req.query.sort === "name_desc") {
      aggr.push({ $sort: { task: -1 } });
    } else {
      aggr.push({ $sort: { createdAt: -1 } });
    }

    const task_count = await Task.aggregate([
      ...aggr,
      { $group: { _id: null, count: { $sum: 1 } } },
      { $project: { _id: 0 } },
    ]);

    if (limit) {
      aggr.push({ $skip: offset });
      aggr.push({ $limit: limit });
    }

    const tasks = await Task.aggregate([...aggr]);

    return res.status(200).send({ tasks, total_count: task_count?.[0]?.count });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const fetchTaskById: RequestHandler = async (req, res) => {
  try {
    const task = await Task.findById(req.query.taskId)
      .populate("hotel area")
      .lean();
    return res.status(200).send({ task });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const deactivateTask: RequestHandler = async (req, res) => {
  try {
    await Task.findByIdAndUpdate(req.query.taskId, { is_active: false });
    return res.status(200).send({ message: "Task is deactivated!" });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const activateTask: RequestHandler = async (req, res) => {
  try {
    await Task.findByIdAndUpdate(req.query.taskId, { is_active: true });
    return res.status(200).send({ message: "Task is activated!" });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};
