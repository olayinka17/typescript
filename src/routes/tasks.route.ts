import express from "express";
import {
  getTasks,
  getTasksbyId,
  createTasks,
  updateTask,
  deleteTasks,
} from "../controllers/tasks.controller.js";
import { protect } from "../middlewares/auth.middleware.js";
import { setUserIds } from "../middlewares/tasks.middleware.js";
const Router = express.Router();

Router.use(protect);

Router.get("/", getTasks);
Router.get("/:id", getTasksbyId);
Router.post("/", setUserIds, createTasks);
Router.patch("/:id", updateTask);
Router.delete("/:id", deleteTasks);

export default Router;
