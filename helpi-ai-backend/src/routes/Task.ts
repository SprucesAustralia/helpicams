import { Router } from "express";
import { isAuthenticated } from "../middleware/authenticate";
import {
  activateTask,
  deactivateTask,
  fetchTaskById,
  fetchTasks,
  upsertTask,
} from "../controller/Task";

const route = Router();

route.post("/upsert-task", isAuthenticated, upsertTask);
route.get("/fetch-tasks", isAuthenticated, fetchTasks);
route.get("/fetch-task-by-id", isAuthenticated, fetchTaskById);
route.get("/deactivate-task", isAuthenticated, deactivateTask);
route.get("/activate-task", isAuthenticated, activateTask);

export default route;
