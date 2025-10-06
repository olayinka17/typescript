
import { User } from "../models/user.js";
import { CatchAsync } from "../utils/CatchAsync.js";
import  CustomError  from "../utils/CustomError.js";
import "dotenv/config"
import type { NextFunction, Request, Response } from "express";
interface MyPayload {
  id: string;
}
import { verifyJwt } from "../utils/jwt.js";

export const protect = CatchAsync<{}, any, {}, {}>(async(req: Request, res: Response, next: NextFunction) => {
    let token;
    if(req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
        token = req.headers.authorization.split(" ")[1]
    }

    if (!token) {
        throw new CustomError("You are not logged in. Kindly log in to have access to this page.", 401)
    }
    
    const decoded = await verifyJwt<MyPayload>(token, process.env.JWT_SECRET!)
    const currentUser = await User.findById(decoded.id)

    req.user = currentUser
    next()
})

