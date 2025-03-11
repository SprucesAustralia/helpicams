import { RequestHandler } from "express";
import { TaskAssignment } from "../models/TaskAssignment";
import { Types } from "mongoose";
import { UserHotel } from "../models/UserHotel";
import moment from "moment";

export const upsertTaskAssignment: RequestHandler = async (req, res) => {
  try {
    let taskAssignmentData = {};

    Object.keys(req.body).map((key) => {
      switch (key) {
        case "hotel":
          taskAssignmentData = { ...taskAssignmentData, hotel: req.body.hotel };
          break;
        case "assigned_date":
          taskAssignmentData = {
            ...taskAssignmentData,
            assigned_date: req.body.assigned_date,
          };
          break;
        case "task":
          taskAssignmentData = { ...taskAssignmentData, task: req.body.task };
          break;
        case "area":
          taskAssignmentData = { ...taskAssignmentData, area: req.body.area };
          break;
        // case "room_no":
        //   taskAssignmentData = {
        //     ...taskAssignmentData,
        //     room_no: req.body.room_no,
        //   };
        //   break;
        case "sub_area":
          taskAssignmentData = {
            ...taskAssignmentData,
            sub_area: req.body.sub_area,
          };
          break;
        case "user":
          taskAssignmentData = { ...taskAssignmentData, user: req.body.user };
          break;
        case "camera":
          taskAssignmentData = {
            ...taskAssignmentData,
            camera: req.body.camera,
          };
          break;
        case "notes":
          taskAssignmentData = { ...taskAssignmentData, notes: req.body.notes };
          break;
        case "start_time":
          taskAssignmentData = {
            ...taskAssignmentData,
            start_time: req.body.start_time,
          };
          break;
        case "end_time":
          taskAssignmentData = {
            ...taskAssignmentData,
            end_time: req.body.end_time,
          };
          break;
      }
    });

    let rooms = [];
    if (req.body.room_no) {
      rooms = req.body.room_no.split(",");
    }

    if (rooms?.length > 1) {
      for (let room_no of rooms) {
        const taskAssignmentId = new Types.ObjectId();
        await TaskAssignment.findByIdAndUpdate(
          taskAssignmentId,
          { ...taskAssignmentData, room_no: room_no.trim() },
          { upsert: true, setDefaultsOnInsert: true }
        );
      }
    } else {
      const taskAssignmentId = req.body._id || new Types.ObjectId();
      await TaskAssignment.findByIdAndUpdate(
        taskAssignmentId,
        { ...taskAssignmentData, room_no: rooms[0] ? rooms[0].trim() : "" },
        { upsert: true, setDefaultsOnInsert: true }
      );
    }

    return res.status(200).send({ message: "Done!" });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const fetchTaskAssignments: RequestHandler = async (req, res) => {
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

    if (req.query.filter === "complete") {
      if (
        req.query.type === "csv_export" &&
        req.query.start_time &&
        req.query.end_time
      ) {
        aggr = [
          ...aggr,
          {
            $match: {
              $and: [
                {
                  start_time: {
                    // $ne: null,
                    $gte: new Date(req.query.start_time as string),
                  },
                },
                {
                  end_time: {
                    // $ne: null,
                    $lte: new Date(req.query.end_time as string),
                  },
                },
              ],
            },
          },
        ];
      } else {
        aggr = [
          ...aggr,
          {
            $match: {
              $and: [
                { start_time: { $ne: null } },
                { end_time: { $ne: null } },
              ],
            },
          },
        ];
      }
    } else {
      aggr = [
        ...aggr,
        {
          $match: {
            $or: [{ end_time: null }, { start_time: null }],
          },
        },
      ];
    }

    aggr.push(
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
          localField: "user",
          foreignField: "_id",
          as: "user",
        },
      },
      {
        $unwind: {
          path: "$user",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "tasks",
          localField: "task",
          foreignField: "_id",
          as: "task",
        },
      },
      {
        $unwind: {
          path: "$task",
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
            { "task.task": { $regex: req.query.search, $options: "i" } },
            { "user.name": { $regex: req.query.search, $options: "i" } },
            { "user.email": { $regex: req.query.search, $options: "i" } },
          ],
        },
      });
    }

    if (req.query.sort === "assigned_asc") {
      aggr.push({ $sort: { assigned_date: 1 } });
    } else if (req.query.sort === "task_asc") {
      aggr.push({ $sort: { "task.task": 1 } });
    } else if (req.query.sort === "task_desc") {
      aggr.push({ $sort: { "task.task": -1 } });
    } else {
      aggr.push({ $sort: { assigned_date: -1 } });
    }

    const task_assignment_count = await TaskAssignment.aggregate([
      ...aggr,
      { $group: { _id: null, count: { $sum: 1 } } },
      { $project: { _id: 0 } },
    ]);

    if (
      limit &&
      !(
        req.query.type === "csv_export" &&
        req.query.start_time &&
        req.query.end_time
      )
    ) {
      aggr.push({ $skip: offset });
      aggr.push({ $limit: limit });
    }

    console.log(JSON.stringify(aggr));

    const task_assignments = await TaskAssignment.aggregate([...aggr]);

    return res.status(200).send({
      task_assignments,
      total_count: task_assignment_count?.[0]?.count,
    });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const fetchTaskAssignmentById: RequestHandler = async (req, res) => {
  try {
    const task_assignment = await TaskAssignment.findById(req.query.id)
      // .populate("task area user camera hotel")
      .lean();

    return res.status(200).send({ task_assignment });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};

export const fetchCleanerTaskAssignments: RequestHandler = async (req, res) => {
  try {
    let aggr: any = [];

    if (!req.query?.cleaner_id) {
      return res.status(400).send({ message: "Cleaner is not mentioned" });
    }
    aggr.push({
      $match: { user: new Types.ObjectId(req.query?.cleaner_id as string) },
    });

    if (req.query.task_type === "start") {
      aggr.push({
        $match: {
          start_time: null,
        },
      });
    } else {
      aggr.push({
        $match: {
          $and: [
            {
              start_time: { $ne: null },
            },
            { end_time: null },
          ],
        },
      });
    }

    // const hotels = await UserHotel.find({ user: req.cameraUserData?.userId })
    //   .select("hotel")
    //   .lean();
    // aggr = [
    //   ...aggr,
    //   { $match: { hotel: { $in: hotels.map((h) => h.hotel) } } },
    // ];

    aggr.push(
      {
        $lookup: {
          from: "tasks",
          localField: "task",
          foreignField: "_id",
          as: "task",
        },
      },
      {
        $unwind: {
          path: "$task",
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

    // const task_assignment_count = await TaskAssignment.aggregate([
    //   ...aggr,
    //   { $group: { _id: null, count: { $sum: 1 } } },
    //   { $project: { _id: 0 } },
    // ]);

    const task_assignments = await TaskAssignment.aggregate([...aggr]);

    return res.status(200).send({
      task_assignments,
      // total_count: task_assignment_count?.[0]?.count,
    });
  } catch (error) {
    console.error(error);
    return res.status(400).send({ message: "Error occured!", error: error });
  }
};
