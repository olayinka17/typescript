import type { Request, Response } from "express";
import mongoose from "mongoose";
import { CatchAsync } from "../utils/CatchAsync.js";
import {
  createTasksService,
  deleteTaskService,
  getAlltasksService,
  getTasksByIdService,
  updateTaskService,
  type TaskUpdateBody,
  type TasksI,
} from "../services/tasks.service.js";

export interface TasksQuery {
  sort?: string;
  page?: string;
  limit?: string;
  field?: string;
  [key: string]: any;
}

export const getTasks = CatchAsync<{}, any, any, TasksQuery>(
  async (req: Request, res: Response) => {
    const query: TasksQuery = req.query as unknown as TasksQuery;

    const tasks = await getAlltasksService(req.user.id, query);

    res.status(200).json({
      status: "success",
      data: {
        tasks,
      },
    });
  }
);

export const getTasksbyId = CatchAsync<{ id: string }, any, any, TasksQuery>(
  async (req: Request, res: Response) => {
    const taskId = req.params.id as string;
    const task = await getTasksByIdService(taskId);

    res.status(200).json({
      status: "success",
      data: {
        task,
      },
    });
  }
);

export const createTasks = CatchAsync<
  {},
  any,
  {
    title: string;
    content: string;
    state: "pending" | "completed" | "deleted";
    user: mongoose.Types.ObjectId;
  },
  {}
>(async (req: Request, res: Response) => {
  const { title, content, state, user } = req.body;

  const task = await createTasksService({
    title,
    content,
    state,
    user,
  });

  res.status(201).json({
    status: "success",
    data: {
      task,
    },
  });
});

export const updateTask = CatchAsync<{ id: string }, any, TaskUpdateBody, {}>(
  async (req: Request, res: Response) => {
    const userId = req.user.id;
    const taskId = req.params.id as string;
    const updates = req.body;

    const task = await updateTaskService(userId, taskId, updates);
    res.status(200).json({
      status: "success",
      data: {
        task,
      },
    });
  }
);

export const deleteTasks = CatchAsync<{ id: string }, any, {}, {}>(
  async (req: Request, res: Response) => {
    const userId = req.user.id;
    const taskId = req.params.id as string;

    const task = await deleteTaskService(userId, taskId);

    res.status(200).json({
      status: "success",
      data: {
        task,
      },
    });
  }
);
