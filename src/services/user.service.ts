import { User } from "../models/user.js";
import CustomError from "../utils/CustomError.js";
import type { IUser } from "../models/user.js";
import "dotenv/config.js";

interface signUpI {
  username: string;
  email: string;
  password: string;
  confirmedPassword: string;
}

interface logInI {
  email: string;
  password: string;
}

export const signUpService = async ({
  username,
  email,
  password,
  confirmedPassword,
}: signUpI): Promise<IUser> => {
  const newUser = await User.create({
    username,
    email,
    password,
    confirmedPassword,
  });
  return newUser;
};

export const logInService = async ({
  email,
  password,
}: logInI): Promise<IUser | void> => {
  if (!email || !password) {
    throw new CustomError("Please enter your password or email", 400);
  }

  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    throw new CustomError("Incorrect email or password", 401);
  }

  const isMatch = await user.correctPassword(password, user.password);

  if (!isMatch) {
    throw new CustomError("Incorrect password or Email", 401);
  }

  return user;
};
