import { Router } from "express";
import {
  isAuthenticated,
  isCameraAuthenticated,
} from "../middleware/authenticate";
import {
  fetchCleanerTaskAssignments,
  fetchTaskAssignmentById,
  fetchTaskAssignments,
  upsertTaskAssignment,
} from "../controller/TaskAssignment";

const route = Router();

route.post("/upsert-task-assignment", isAuthenticated, upsertTaskAssignment);
route.get("/fetch-task-assignments", isAuthenticated, fetchTaskAssignments);
route.get(
  "/fetch-task-assignment-by-id",
  isAuthenticated,
  fetchTaskAssignmentById
);

route.get(
  "/fetch-assignments",
  isCameraAuthenticated,
  fetchCleanerTaskAssignments
);

export default route;
