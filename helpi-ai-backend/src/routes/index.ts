import { Router } from "express";
import User from "./User";
import Hotel from "./Hotel";
import Camera from "./Camera";
import Task from "./Task";
import TaskAssignment from "./TaskAssignment";

const app = Router();

app.use(User).use(Hotel).use(Camera).use(Task).use(TaskAssignment);

export default app;
