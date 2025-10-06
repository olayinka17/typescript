import mongoose from "mongoose";
import { Tasks, type ITask } from "../models/tasks.js";
import  CustomError  from "../utils/CustomError.js";
// import { ITask } from "@/models/tasks.js";
import "dotenv/config.js";
import { APIFeatures } from "../utils/APIFeatures.js";
import type { QueryParams } from "../utils/APIFeatures.js";


export interface TasksI {
  title: string;
  content: string;
  state: "pending" | "completed" | "deleted";
  user: mongoose.Types.ObjectId;
}

export type TaskUpdateBody = Partial<TasksI>;


export const getAlltasksService = async (
  userId: string,
  query: QueryParams
) => {
  let filter: Record<string, any> = { user: userId };

  if (query.state) {
    filter.state = query.state;
  }

  const features = new APIFeatures(Tasks.find(filter), query)
    .filter()
    .sort()
    .limitingFields()
    .paginate();
  const tasks = await features.query;

  return tasks;
};

export const getTasksByIdService = async (id: string) => {
  const task = await Tasks.findById(id);
  if (!task) {
    throw new CustomError("Specfied tasks not found", 404);
  }
  return task;
};

export const createTasksService = async ({
  title,
  content,
  state,
  user,
}: TasksI): Promise<ITask> => {
  const task = await Tasks.create({
    title,
    content,
    state,
    user,
  });
  return task;
};

export const updateTaskService = async (
  userId: string,
  id: string,
  updates: TaskUpdateBody
): Promise<ITask> => {
  const task = await Tasks.findOne({ _id: id });

  if (!task) {
    throw new CustomError("specified task with the id not found", 404);
  }

  if (task.user._id.toString() !== userId) {
    throw new CustomError("This task does not belong to you.", 403);
  }
  if (updates.title !== undefined) task.title = updates.title;
  if (updates.content !== undefined) task.content = updates.content;
  if (updates.state !== undefined) task.state = updates.state;
  await task.save();

  return task;
};

export const deleteTaskService = async (userId: string, id: string) => {
    const task = await Tasks.findOne({_id: id})
    if(!task) {
        throw new CustomError("Specified task with the id not found", 404)
    }

    if(task.user._id.toString() !== userId) {
        throw new CustomError("this task does not belong to you.", 403)
    }
    await task.deleteOne()

    return task
}