import type { NextFunction, Request, Response } from "express";
import type { TasksI } from "../services/tasks.service.js";

type user = Partial<TasksI>
export const setUserIds = (req: Request, res: Response, next: NextFunction): void => {
    const tasksInfo: user  = req.body 

    if(!tasksInfo.user) tasksInfo.user = req.user.id
    next()
}