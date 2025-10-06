import type { NextFunction, Request, Response } from "express";
import { CatchAsync } from "../utils/CatchAsync.js";
import { signUpService, logInService } from "../services/user.service.js";
import { sendCreatedToken } from "../utils/jwt.js";

export const signup = CatchAsync<
  {},
  any,
  {
    username: string;
    email: string;
    password: string;
    confirmedPassword: string;
  },
  {}
>(async (req: Request, res: Response) => {
  const { username, email, password, confirmedPassword } = req.body;

  const newUser = await signUpService({
    username,
    email,
    password,
    confirmedPassword,
  });

  sendCreatedToken(newUser, 201, res);
});

export const login = CatchAsync<
  {},
  any,
  { email: string; password: string },
  {}
>(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  const user = await logInService({ email, password });

  sendCreatedToken(user, 200, res);
});
