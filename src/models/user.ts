import mongoose, { Document, Model } from "mongoose";
import validator from "validator";
import bcrypt from "bcryptjs";

const Schema = mongoose.Schema;

export type IUser = Document  & {
  username: string;
  email: string;
  password: string;
  confirmedPassword?: string;
  correctPassword(
    candidatePassword: string,
    userPassword: string
  ): Promise<boolean>;
}

const UserSchema = new Schema<IUser>({
  username: {
    type: String,
    required: true,
    maxLength: [15, "username can never be more than 15 characters"],
  },
  email: {
    type: String,
    unique: true,
    lowecase: true,
    validate: [validator.isEmail, "please enter a valid email address"],
  },
  password: {
    type: String,
    required: [true, "please enter a password"],
    select: false,
  },
  confirmedPassword: {
    type: String,
    required: [true, "please confirm your password"],
    validate: {
      validator: function (this: IUser, el: String) {
        return el === this.password;
      },
      message: "password are not the same",
    },
  },
});

UserSchema.pre<IUser>("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  this.set("confirmedPassword", undefined)
  
  next();
});

UserSchema.methods.correctPassword = async function (
  candidatePassword: string,
  userPassword: string
): Promise<boolean> {
  return await bcrypt.compare(candidatePassword, userPassword);
};

export const User: Model<IUser> = mongoose.model<IUser>("users", UserSchema);
